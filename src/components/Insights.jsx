import { useMemo, useState } from "react";
import PersonPicker, { Avatar } from "./PersonPicker.jsx";
import { MODES } from "./Icons.jsx";
import { stayType, summarize, yearsOf } from "../lib/summary.js";
import { fmtDuration, MONTHS, splitDuration } from "../lib/time.js";

const TH = "py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-mist first:pl-0 first:text-left pl-3";
const TD = "mono py-2.5 text-right text-[13px] first:pl-0 first:text-left pl-3";

// travel time + stay days as "2d 3h" (24 h rolls into a new day)
const dh = (mins) => {
  if (!mins) return "–";
  const { d, h, m } = splitDuration(mins);
  if (!d && !h) return `${m}m`;
  return d ? (h ? `${d}d ${h}h` : `${d}d`) : `${h}h`;
};
const num = (n) => (n ? n : "–");

function Card({ title, children }) {
  return (
    <section className="rise rounded-3xl border border-line bg-deck p-4">
      <h3 className="display mb-1 text-base font-bold">{title}</h3>
      {children}
    </section>
  );
}

export default function Insights({ travel: allTravel, stay: allStay, people, person, loading }) {
  const [who, setWho] = useState(person || "all");
  const effectiveWho = who === "all" || people.includes(who) || !people.length ? who : "all";
  const [kind, setKind] = useState("all"); // all | Business | Personal
  const pick = (list) => (effectiveWho === "all" ? list : list.filter((x) => x.person === effectiveWho));
  const travel = useMemo(() => pick(allTravel).filter((t) => kind === "all" || t.type === kind), [allTravel, effectiveWho, kind]);
  const byType = useMemo(() => {
    const o = { Personal: { n: 0, mins: 0 }, Business: { n: 0, mins: 0 } };
    for (const t of pick(allTravel)) if (t.mins > 0) { o[t.type].n++; o[t.type].mins += t.mins; }
    return o;
  }, [allTravel, effectiveWho]);
  const stay = useMemo(
    () => pick(allStay).filter((x) => kind === "all" || stayType(allTravel, x) === kind),
    [allStay, allTravel, effectiveWho, kind]
  );
  const personTravel = useMemo(() => pick(allTravel), [allTravel, effectiveWho]);

  const years = useMemo(() => yearsOf(travel, stay), [travel, stay]);
  const [year, setYear] = useState(null);
  const [month, setMonth] = useState("all");
  const thisYear = new Date().getFullYear();
  const activeYear = year === "all" || years.includes(year) ? year : years[0] ?? thisYear;

  const activeMonth = activeYear === "all" ? "all" : month;
  const s = useMemo(() => summarize({ travel, stay, year: activeYear, month: activeMonth, allTravel: personTravel }), [travel, stay, personTravel, activeYear, activeMonth]);
  const everyone = useMemo(
    () =>
      summarize({
        travel: allTravel.filter((t) => kind === "all" || t.type === kind),
        stay: allStay.filter((x) => kind === "all" || stayType(allTravel, x) === kind),
        allTravel,
        year: activeYear,
        month: activeMonth,
      }),
    [allTravel, allStay, kind, activeYear, activeMonth]
  );

  if (loading) {
    return (
      <div className="space-y-3">
        {[90, 200, 120].map((h, i) => (
          <div key={i} className="skeleton rounded-3xl" style={{ height: h }} />
        ))}
      </div>
    );
  }

  const byDayView = activeYear !== "all" && activeMonth !== "all";

  return (
    <div className="space-y-4">
      {/* filters: traveller, year, month */}
      <PersonPicker people={people} value={effectiveWho} onChange={setWho} allowAll canAdd={false} locked />
      <div className="grid grid-cols-3 gap-2">
        {[["all", "All trips"], ["Personal", "Personal"], ["Business", "Business"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={`display h-10 rounded-xl border text-sm font-bold active:scale-95 ${kind === k ? "border-sky text-sky" : "border-line text-mist"}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-mist">Year</span>
          <select
            value={activeYear}
            onChange={(e) => setYear(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="display h-14 w-full rounded-xl border border-line bg-night/60 px-3 text-lg font-bold text-white outline-none focus:border-sky"
          >
            <option value="all">All years</option>
            {[...new Set([...years, thisYear])].sort((a, b) => b - a).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-mist">Month</span>
          <select
            value={activeMonth}
            disabled={activeYear === "all"}
            onChange={(e) => setMonth(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="display h-14 w-full rounded-xl border border-line bg-night/60 px-3 text-lg font-bold text-white outline-none focus:border-sky disabled:opacity-40"
          >
            <option value="all">All months</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {s.rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-mist">No trips or stays logged for this selection yet.</p>
      ) : (
        <>
          {/* main table */}
          <Card title={activeYear === "all" ? "By year" : activeMonth === "all" ? `By month · ${activeYear}` : `By day · ${MONTHS[activeMonth]} ${activeYear}`}>
            <table className="w-full border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-line">
                  <th className={`${TH}`}>{activeYear === "all" ? "Year" : activeMonth === "all" ? "Month" : "Day"}</th>
                  <th className={`${TH}`}>Trips</th>
                  <th className={`${TH}`}>Travel</th>
                  <th className={`${TH}`}>Stay</th>
                  <th className={`${TH}`}>Total</th>
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r) => (
                  <tr key={r.label} className="border-b border-line/60">
                    <td className={`${TD} font-semibold`}>{r.label}</td>
                    <td className={TD}>{num(r.trips)}</td>
                    <td className={TD}>{r.mins ? fmtDuration(r.mins) : "–"}</td>
                    <td className={`${TD} pl-3`}>
                      {dh(r.stayMins)}
                      {r.cities.length > 0 && <span className="ml-1 font-sans text-[11px] text-mist">({r.cities.join(", ")})</span>}
                    </td>
                    <td className={`${TD} font-bold text-sky`}>{dh(r.mins + r.stayMins)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className={`${TD} font-bold`}>All</td>
                  <td className={`${TD} font-bold`}>{s.totals.trips}</td>
                  <td className={`${TD} font-bold`}>{fmtDuration(s.totals.mins)}</td>
                  <td className={`${TD} font-bold`}>{dh(s.totals.stayMins)}</td>
                  <td className={`${TD} font-bold`} style={{ color: "#ffc46b" }}>
                    {dh(s.totals.mins + s.totals.stayMins)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </Card>

          {/* by trip type */}
          <Card title="By trip type">
            <div className="mt-2 grid grid-cols-2 gap-3">
              {["Personal", "Business"].map((k) => (
                <div key={k} className="rounded-2xl border border-line p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-mist">{k}</p>
                  <p className="mono text-lg font-bold">{byType[k].n} trips</p>
                  <p className="mono text-xs text-mist">{dh(byType[k].mins)}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* by mode */}
          <Card title="By mode">
            <table className="w-full table-fixed border-collapse">
              <thead>
                <tr className="border-b border-line">
                  <th className={`${TH} w-[40%]`}>Mode</th>
                  <th className={`${TH} w-[20%]`}>Trips</th>
                  <th className={`${TH} w-[40%]`}>Travel</th>
                </tr>
              </thead>
              <tbody>
                {s.modes.map((m) => {
                  const M = MODES[m.mode];
                  return (
                    <tr key={m.mode} className="border-b border-line/60 last:border-0">
                      <td className={TD}>
                        <span className="flex items-center gap-2 font-sans text-sm" style={{ color: M.color }}>
                          <M.Icon width={18} height={18} /> {m.mode}
                        </span>
                      </td>
                      <td className={TD}>{num(m.trips)}</td>
                      <td className={TD}>{m.mins ? fmtDuration(m.mins) : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          {/* top places: nights away only */}
          {s.places.some((p) => p.nights > 0) && (
            <Card title="Top places">
              <table className="w-full table-fixed border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className={`${TH} w-[70%]`}>Place</th>
                    <th className={`${TH} w-[30%]`}>Stay days</th>
                  </tr>
                </thead>
                <tbody>
                  {s.places
                    .filter((p) => p.nights > 0)
                    .sort((x, y) => y.nights - x.nights)
                    .slice(0, 5)
                    .map((p) => (
                      <tr key={p.name} className="border-b border-line/60 last:border-0">
                        <td className={`${TD} truncate font-sans text-sm`}>{p.name}</td>
                        <td className={TD}>{p.nights}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      {/* every unique city, A to Z */}
      {s.cities.length > 0 && (
        <Card title={`Cities/Places visited · ${s.cities.length}`}>
          <div className="mt-3 flex flex-wrap gap-2">
            {s.cities.map((c) => (
              <span key={c.name} className="rounded-full border border-line bg-night/60 px-3 py-1.5 text-sm">
                {c.name}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* per traveller, only when looking at everyone */}
      {effectiveWho === "all" && everyone.people.length > 1 && (
        <Card title="By traveller">
          <table className="w-full table-fixed border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} w-[34%]`}>Traveller</th>
                <th className={`${TH} w-[16%]`}>Trips</th>
                <th className={`${TH} w-[24%]`}>Travel</th>
                <th className={`${TH} w-[26%]`}>Total</th>
              </tr>
            </thead>
            <tbody>
              {everyone.people.map((p) => (
                <tr key={p.name} className="border-b border-line/60 last:border-0">
                  <td className={TD}>
                    <span className="flex items-center gap-2 font-sans text-sm">
                      <Avatar name={p.name} size={22} />
                      <span className="truncate">{p.name}</span>
                    </span>
                  </td>
                  <td className={TD}>{num(p.trips)}</td>
                  <td className={TD}>{p.mins ? fmtDuration(p.mins) : "–"}</td>
                  <td className={`${TD} font-bold text-sky`}>{dh(p.mins + p.stayMins)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
