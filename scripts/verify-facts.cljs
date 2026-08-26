#!/usr/bin/env nbb
;; Re-checks every source in facts.edn against the live authority.
;;
;;   nbb scripts/verify-facts.cljs                (from the repository root)
;;   nbb scripts/verify-facts.cljs --facts <path>
;;
;; Three exit codes, on purpose:
;;   0  every source checked out
;;   1  a source did not check out          -- the register is wrong
;;   2  the run could not answer            -- NOT a pass
;;
;; 2 exists because a check that could not run must not return the same value
;; as a check that ran and found nothing. An unreadable facts.edn, a source
;; that could not be reached, an empty register, or a self-test that did not
;; discriminate are all 2, and all of them print REFUSED.
;;
;; THE THREE CHECKS ARE NOT INTERCHANGEABLE.
;;
;;   :e-gov-law-id   Resolve the id through the e-Gov law API and require the
;;                   title and law number to match the register. HTTP status is
;;                   never consulted here: laws.e-gov.go.jp answers 200 for
;;                   /law/<anything>, including ids that do not exist.
;;
;;   :page-identity  2xx, AND the final URL is still the page asked for, AND
;;                   the <title> matches. A status alone establishes nothing:
;;                   www.isa.go.jp answers 200 for every path by redirecting it
;;                   to the agency front page, so a status-only checker reports
;;                   a pass for pages that do not exist.
;;
;;   :page-text      All of :page-identity, plus every string in
;;                   :page/must-contain present in the de-tagged body.
;;
;; THE HOST ASSUMPTIONS ARE RE-MEASURED, NOT CITED.
;; The whole :page-identity branch rests on each host answering something other
;; than 2xx for a path that does not exist. facts.edn declares what each host
;; does; this run fetches a nonexistent path on every host in the register and
;; fails if the answer has changed. Writing "measured 2026-08-26 to 404
;; correctly" in a comment instead would turn a measurement into a constant --
;; and the next reader would quote it without the date.
;;
;; FOUR SELF-TESTS, EACH ASSERTING THE REASON AND NOT THE VERDICT.
;; A negative test that only asserts "it went red" counts a run that went red
;; for an unrelated cause as a discriminating one. Each self-test below drives
;; the real check function and requires a specific :reason keyword back:
;;
;;   :nonexistent-law   an invented law id must not resolve
;;   :title-drift       a real page with the wrong expected title must be caught
;;   :unexpected-redirect  an isa.go.jp path with no declared redirect must be
;;                      caught -- this is the check the register exists for
;;   :missing-text      a real page missing a sentinel string must be caught
;;
;; If any of them does not come back with its own reason, the run exits 2 and
;; reports nothing about the register.
;;
;; THE LAW LOOKUPS ARE CONCURRENT AND THE API THROTTLES. Running this in a
;; tight loop (a mutation suite, say) makes laws.e-gov.go.jp start answering
;; HTML instead of JSON. That is reported as REFUSED, not as a pass and not as
;; a register error, because a throttled run establishes nothing either way.
;;
;; WHY fetch AND NOT curl. Some go.jp hosts answer 403 to curl over both HTTP/2
;; and HTTP/1.1, with or without a browser User-Agent, while answering 200 with
;; full content to fetch at the same moment -- the block is on the TLS
;; fingerprint. A curl-based verifier records a reachable authority as
;; permanently unreachable and looks like it measured that. It measured its own
;; client.

(ns verify-facts
  (:require [clojure.edn :as edn]
            [clojure.string :as str]
            [promesa.core :as p]
            ["fs" :as fs]
            ["process" :as process]))

(def argv (vec (drop 2 (js->clj (.-argv process)))))

(defn- arg [flag default]
  (let [i (.indexOf (into-array argv) flag)]
    (if (and (>= i 0) (< (inc i) (count argv))) (nth argv (inc i)) default)))

(def facts-path (arg "--facts" "facts.edn"))

(def UA (str "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
             " (KHTML, like Gecko) Chrome/126 Safari/537.36"))
(def TIMEOUT-MS 25000)

;; Used only by the self-tests. Neither is a citation and neither is in
;; facts.edn.
(def NONEXISTENT-LAW-ID "999ZZ9999999999")
(def NONEXISTENT-PATH "/no-such-page-zzz999.html")
(def SENTINEL-TEXT "この文字列は実在の官庁ページには存在しない")

(defn- die! [code msg]
  (println msg)
  (.exit process code))

(defn- refuse! [msg]
  (die! 2 (str "REFUSED\t" msg "\n"
               "Refusing to report a pass on a run that could not answer.")))

(defn- with-timeout [f]
  (let [ctrl (js/AbortController.)
        timer (js/setTimeout #(.abort ctrl) TIMEOUT-MS)]
    (-> (f (.-signal ctrl))
        (.then (fn [r] (js/clearTimeout timer) r))
        (.catch (fn [e] (js/clearTimeout timer) {:error (str (.-message e))})))))

(defn- normalise [s]
  (some-> s (str/replace #"\s+" " ") str/trim))

(defn- page-title [body]
  (normalise (second (re-find #"(?is)<title[^>]*>(.*?)</title>" body))))

(defn- de-tag [body]
  (-> body
      (str/replace #"(?s)<script.*?</script>" " ")
      (str/replace #"(?s)<style.*?</style>" " ")
      (str/replace #"(?s)<[^>]+>" " ")
      (str/replace #"\s+" " ")))

(defn- fetch-page
  "{:status :final :title :text} or {:error ..}. Follows redirects on purpose --
  the point is to see WHERE it lands, which a no-follow fetch cannot say."
  [url]
  (with-timeout
    (fn [sig]
      (.then (js/fetch url #js {:redirect "follow" :signal sig
                                :headers #js {"User-Agent" UA
                                              "Accept" "text/html,application/xhtml+xml,*/*;q=0.8"}})
             (fn [res]
               (.then (.text res)
                      (fn [b] {:status (.-status res)
                               :final (.-url res)
                               :title (page-title b)
                               :text (de-tag b)})))))))

(defn- fetch-json
  "The content type is checked before parsing, so a host that answers HTML --
  a throttle page, an outage notice, an edge error -- is reported as that,
  rather than as an opaque \"Unexpected token '<'\". Measured while building
  this: driving the register through a mutation suite fires the law lookups
  fast enough that the API starts answering HTML, and the run has to be able
  to say which of the two happened."
  [url]
  (with-timeout
    (fn [sig]
      (.then (js/fetch url #js {:signal sig
                                :headers #js {"User-Agent" UA "Accept" "application/json"}})
             (fn [res]
               (let [ct (or (.get (.-headers res) "content-type") "")]
                 (cond
                   (not (.-ok res)) {:error (str "HTTP " (.-status res))}
                   (not (str/includes? (str/lower-case ct) "json"))
                   {:error (str "HTTP " (.-status res) " but content-type " (pr-str ct)
                                " -- the host answered a page, not the API")}
                   :else (.then (.json res)
                                (fn [j] {:json (js->clj j :keywordize-keys true)}))))))))) 

;; --- checks -------------------------------------------------------------

(defn- egov-lookup
  "Ask the law API about one id. {:missing true} / {:title .. :num ..} / {:error ..}"
  [id]
  (p/let [r (fetch-json (str "https://laws.e-gov.go.jp/api/2/laws?law_id=" id))]
    (if (:error r)
      {:error (:error r)}
      (let [total (:total_count (:json r))
            hit (first (:laws (:json r)))]
        (if (or (nil? total) (zero? total) (nil? hit))
          {:missing true :total total}
          {:title (get-in hit [:revision_info :law_title])
           :num (get-in hit [:law_info :law_num])})))))

(defn- check-egov [e]
  (let [id (:egov/law-id e)]
    (if (str/blank? (str id))
      (p/resolved {:verdict :refused :reason :no-law-id
                   :why "tagged :e-gov-law-id but has no :egov/law-id"})
      (p/let [r (egov-lookup id)]
        (cond
          (:error r) {:verdict :refused :reason :law-api-unreachable
                      :why (str "law API unreachable: " (:error r))}
          (:missing r) {:verdict :fail :reason :nonexistent-law
                        :why (str "law id " id " does not exist (total_count "
                                  (pr-str (:total r))
                                  ") -- the /law/ URL still answers 200")}
          (not= (:title r) (:egov/law-title e))
          {:verdict :fail :reason :law-title-drift
           :why (str "title drift: register " (pr-str (:egov/law-title e))
                     " vs API " (pr-str (:title r)))}
          (not= (:num r) (:egov/law-num e))
          {:verdict :fail :reason :law-num-drift
           :why (str "law number drift: register " (pr-str (:egov/law-num e))
                     " vs API " (pr-str (:num r)))}
          :else {:verdict :pass :detail (str (:title r) " / " (:num r))})))))

(defn- check-page
  "Shared by :page-identity and :page-text. `text?` decides whether
  :page/must-contain is consulted -- and a register entry that carries
  must-contain without asking for it is itself a finding, because a declared
  check that nothing runs is the failure this file is built against."
  [e text?]
  (let [url (:source/url e)
        expect-final (or (:page/redirects-to e) url)
        needles (vec (:page/must-contain e))]
    (cond
      (and text? (empty? needles))
      (p/resolved {:verdict :refused :reason :no-needles
                   :why "tagged :page-text but has no :page/must-contain"})

      (and (not text?) (seq needles))
      (p/resolved {:verdict :fail :reason :unchecked-needles
                   :why (str "carries :page/must-contain " (pr-str needles)
                             " but is tagged :page-identity, so nothing reads it")})

      :else
      (p/let [r (fetch-page url)]
        (cond
          (:error r) {:verdict :refused :reason :unreachable
                      :why (str "unreachable: " (:error r))}

          (not (<= 200 (:status r) 299))
          {:verdict :fail :reason :not-2xx :why (str "HTTP " (:status r))}

          (not= (:final r) expect-final)
          {:verdict :fail :reason (if (:page/redirects-to e)
                                    :redirect-target-drift
                                    :unexpected-redirect)
           :why (str "landed on " (pr-str (:final r)) ", expected "
                     (pr-str expect-final)
                     " -- a 2xx from somewhere else is not this page")}

          (not= (:title r) (:page/title e))
          {:verdict :fail :reason :title-drift
           :why (str "title drift: register " (pr-str (:page/title e))
                     " vs live " (pr-str (:title r)))}

          :else
          (let [missing (filterv #(not (str/includes? (:text r) %)) needles)]
            (if (seq missing)
              {:verdict :fail :reason :missing-text
               :why (str "absent from the page: " (pr-str missing))}
              {:verdict :pass
               :detail (str "HTTP " (:status r) " / " (:title r)
                            (when (seq needles)
                              (str " / " (count needles) " string(s) present")))})))))))

(defn- check [e]
  (case (:source/verify e)
    :e-gov-law-id (check-egov e)
    :page-identity (check-page e false)
    :page-text (check-page e true)
    (p/resolved {:verdict :refused :reason :unknown-verify
                 :why (str "unknown :source/verify " (pr-str (:source/verify e)))})))

;; --- the hosts the page checks rest on ----------------------------------

(defn- check-host
  "Fetch a path that does not exist and compare with what the register says the
  host does. The :page-identity branch is only worth anything on a host that
  refuses unknown paths; where a host does not, the register has to know."
  [h]
  (let [host (:host/name h)
        url (str "https://" host NONEXISTENT-PATH)]
    (p/let [r (fetch-page url)]
      (cond
        (:error r)
        {:verdict :refused :reason :host-unreachable
         :why (str host " could not be reached: " (:error r))}

        (= :not-found (:host/missing-path h))
        (if (<= 200 (:status r) 299)
          {:verdict :fail :reason :host-soft-404
           :why (str host " now answers HTTP " (:status r) " for " NONEXISTENT-PATH
                     " (landed on " (pr-str (:final r)) "). The register says it "
                     "refuses unknown paths; every :page-identity entry on this "
                     "host rested on that.")}
          {:verdict :pass :detail (str "HTTP " (:status r) " for a path that does not exist")})

        (= :redirects-to (:host/missing-path h))
        (cond
          (not (<= 200 (:status r) 299))
          {:verdict :fail :reason :host-behaviour-drift
           :why (str host " answered HTTP " (:status r)
                     ", but the register says it redirects everything to "
                     (pr-str (:host/redirect-target h)))}
          (not= (:final r) (:host/redirect-target h))
          {:verdict :fail :reason :host-behaviour-drift
           :why (str host " sent " NONEXISTENT-PATH " to " (pr-str (:final r))
                     ", register says " (pr-str (:host/redirect-target h)))}
          :else
          {:verdict :pass
           :detail (str "HTTP " (:status r) " -> " (:final r)
                        " for a path that does not exist, as declared")})

        :else
        {:verdict :refused :reason :unknown-host-behaviour
         :why (str "unknown :host/missing-path " (pr-str (:host/missing-path h)))}))))

;; --- the register's own claims about itself -----------------------------

(defn- coverage-findings [entities sourced hosts]
  (let [cov (first (filter #(= :coverage (:source/kind %)) entities))
        page-hosts (into #{} (keep (fn [e]
                                     (when (#{:page-identity :page-text} (:source/verify e))
                                       (.-host (js/URL. (:source/url e)))))
                                   sourced))
        declared-hosts (into #{} (map :host/name hosts))]
    (if-not cov
      ["facts.edn has no :coverage entity -- it never says what it leaves out"]
      (let [by (frequencies (map :source/verify sourced))
            ids (map :source/id sourced)
            urls (map :source/url sourced)
            undeclared (sort (remove declared-hosts page-hosts))]
        (cond-> []
          (not= (:coverage/entries cov) (count sourced))
          (conj (str ":coverage/entries says " (:coverage/entries cov)
                     ", file has " (count sourced)))
          (not= (:coverage/by-verify cov) by)
          (conj (str ":coverage/by-verify says " (pr-str (:coverage/by-verify cov))
                     ", file has " (pr-str by)))
          (not= (count ids) (count (set ids)))
          (conj "duplicate :source/id -- the join key is not a key")
          (not= (count urls) (count (set urls)))
          (conj "duplicate :source/url -- the same source counted twice")
          (seq undeclared)
          (conj (str "page entries on hosts with no :host-behaviour entity: "
                     (pr-str undeclared)
                     " -- their checks rest on an assumption nothing measures")))))))

;; --- self-tests ---------------------------------------------------------
;; Each drives the real check function and requires its own :reason back.

(defn- self-test-law []
  (p/let [r (egov-lookup NONEXISTENT-LAW-ID)]
    (cond
      (:error r) {:ok false :fatal true
                  :why (str "law API unreachable (" (:error r) ")")}
      (:missing r) {:ok true
                    :detail (str NONEXISTENT-LAW-ID " does not resolve (total_count "
                                 (pr-str (:total r)) ") though its /law/ URL answers 200")}
      :else {:ok false
             :why (str NONEXISTENT-LAW-ID " resolved to " (pr-str (:title r))
                       " -- the e-Gov branch cannot tell an invented id from a real one")})))

(defn- expect-reason [label want r]
  (if (= want (:reason r))
    {:ok true :detail (str label " -> " (name want))}
    {:ok false
     :why (str label " came back " (pr-str (:verdict r)) " / " (pr-str (:reason r))
               ", wanted " (pr-str want) ". " (:why r))}))

(defn- self-test-title [probe]
  (p/let [r (check-page (assoc probe :page/title "この題名ではない") false)]
    (expect-reason "wrong expected title" :title-drift r)))

(defn- self-test-redirect []
  ;; A host that 200s every path is exactly the failure :page-identity exists to
  ;; catch. No :page/redirects-to declared, so landing elsewhere must be caught.
  (p/let [r (check-page {:source/url (str "https://www.isa.go.jp" NONEXISTENT-PATH)
                         :page/title "出入国在留管理庁ホームページ"}
                        false)]
    (expect-reason "undeclared redirect on a host that 200s everything"
                   :unexpected-redirect r)))

(defn- self-test-text [probe]
  (p/let [r (check-page (assoc probe :source/verify :page-text
                                     :page/must-contain [SENTINEL-TEXT])
                        true)]
    (expect-reason "sentinel string that is not on the page" :missing-text r)))

;; --- run ----------------------------------------------------------------

(defn- read-facts
  "Read facts.edn as EXACTLY ONE top-level form.

  edn/read-string returns the first form and discards the rest of the string,
  so a register with a broken or extra entity appended after the closing
  bracket parses cleanly and verifies green -- the appended text is never seen
  by anything. Wrapping the file in one more vector turns \"there is trailing
  content\" into either a reader error or a count, both of which are answerable."
  []
  (let [text (try (fs/readFileSync facts-path "utf8")
                  (catch :default e
                    (refuse! (str "cannot read " facts-path ": " (.-message e)))))
        forms (try (edn/read-string (str "[" text "\n]"))
                   (catch :default e
                     (refuse! (str "cannot read " facts-path ": " (.-message e)))))]
    (if (= 1 (count forms))
      (first forms)
      (refuse! (str facts-path " holds " (count forms) " top-level forms. "
                    "Only the first would ever be read, so the rest would be "
                    "silently ignored.")))))

(let [data (read-facts)]
  (when-not (vector? data)
    (refuse! (str facts-path " is not tx-data (expected a vector of maps)")))
  (let [entities (filterv map? data)
        sourced (filterv :source/url entities)
        hosts (filterv #(= :host-behaviour (:source/kind %)) entities)
        probe (first (filter #(= :page-identity (:source/verify %)) sourced))]
    (cond
      (zero? (count sourced))
      (refuse! (str facts-path " declares 0 sources. An empty register is not a "
                    "clean register."))

      (zero? (count hosts))
      (refuse! (str facts-path " declares no :host-behaviour. The page checks "
                    "would rest on an assumption nothing measures."))

      (nil? probe)
      (refuse! (str facts-path " has no :page-identity entry to drive the page "
                    "self-tests with. They would pass by not running."))

      :else
      (p/let [selfs (p/all [(self-test-law)
                            (self-test-title probe)
                            (self-test-redirect)
                            (self-test-text probe)])]
        (let [selfs (vec selfs)
              bad (filterv #(not (:ok %)) selfs)]
          (doseq [s selfs]
            (println (str "SELF-TEST\t" (if (:ok s) "ok" "BROKEN") "\t"
                          (or (:detail s) (:why s)))))
          (when (seq bad)
            (refuse! (str (count bad) " self-test(s) did not discriminate. "
                          "Nothing below would mean anything.")))
          (p/let [host-results (p/all (mapv (fn [h] (p/let [r (check-host h)]
                                                      (assoc r :entity h)))
                                            hosts))
                  results (p/all (mapv (fn [e] (p/let [r (check e)] (assoc r :entity e)))
                                       sourced))]
            (let [host-results (vec host-results)
                  results (vec results)
                  all (into host-results results)
                  by (fn [v] (filterv #(= v (:verdict %)) all))
                  passed (by :pass) failed (by :fail) refused (by :refused)
                  cov (coverage-findings entities sourced hosts)]
              (println (str "SCANNED\t" (count results) "\tof " (count sourced)
                            " sourced entries in " facts-path))
              (println (str "HOSTS\t" (count host-results) "\tmissing-path behaviours re-measured"))
              (doseq [r host-results]
                (println (str "  " (str/upper-case (name (:verdict r)))
                              "\thost:" (:host/name (:entity r))
                              "\t" (or (:detail r) (:why r)))))
              (doseq [r results]
                (println (str "  " (str/upper-case (name (:verdict r)))
                              "\t" (:source/id (:entity r))
                              "\t" (or (:detail r) (:why r)))))
              (doseq [f cov] (println (str "  FAIL\tregister.coverage\t" f)))
              (println (str "pass=" (count passed) " fail=" (count failed)
                            " refused=" (count refused)
                            " coverage-findings=" (count cov)))
              (cond
                (or (seq refused) (not= (count results) (count sourced)))
                (refuse! (str (count refused) " source(s) could not be reached or carry "
                              "no usable check. This run does not establish that the "
                              "register is correct."))

                (or (seq failed) (seq cov))
                (die! 1 (str "FAIL\t" (count failed) " source(s) + " (count cov)
                             " coverage finding(s)"))

                :else
                (die! 0 (str "OK\t" (count passed) " checks verified ("
                             (count results) " sources + " (count host-results)
                             " host behaviours)"))))))))))
