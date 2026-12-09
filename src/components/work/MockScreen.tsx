import type { Project } from "@/content";

/** A designed stand-in screen for projects without a live screenshot. */
export default function MockScreen({ p }: { p: Project }) {
  const a = p.accent;
  const wp = p.mock === "plugin";
  return (
    <div className="absolute inset-0 flex bg-[#0f1013] text-[7px] text-white/80 md:text-[9px]">
      {/* sidebar */}
      <div className={`flex w-[22%] flex-col gap-2 border-r border-white/5 p-[3%] ${wp ? "bg-[#1d2327]" : "bg-[#0a0b0d]"}`}>
        <div className="mb-2 flex items-center gap-1.5">
          <span className="grid h-4 w-4 place-items-center rounded font-bold text-white md:h-5 md:w-5" style={{ background: a }}>
            {p.name[0]}
          </span>
          <span className="truncate font-semibold">{p.name}</span>
        </div>
        {["Dashboard", wp ? "Plugins" : "Overview", wp ? "Settings" : "Analytics", "Users", "Reports", "Settings"].map((s, i) => (
          <div key={i} className={`truncate rounded px-1.5 py-1 ${i === 1 ? "text-white" : "text-white/40"}`} style={i === 1 ? { background: `${a}33` } : undefined}>
            {s}
          </div>
        ))}
      </div>
      {/* main */}
      <div className="flex flex-1 flex-col gap-[3%] p-[3%]">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-bold md:text-xs">{p.script}</span>
          <span className="rounded-full px-2 py-0.5 text-white" style={{ background: a }}>
            + New
          </span>
        </div>
        <Body p={p} />
      </div>
    </div>
  );
}

function Stat({ label, value, a }: { label: string; value: string; a: string }) {
  return (
    <div className="flex-1 rounded-md border border-white/5 bg-white/[.03] p-[6%]">
      <div className="text-white/40">{label}</div>
      <div className="mt-1 text-[10px] font-bold md:text-sm" style={{ color: a }}>
        {value}
      </div>
    </div>
  );
}

function Bars({ a }: { a: string }) {
  const h = [40, 65, 50, 80, 55, 90, 70, 95, 60, 85, 75, 100];
  return (
    <div className="flex flex-1 items-end gap-[2%] rounded-md border border-white/5 bg-white/[.02] p-[3%]">
      {h.map((v, i) => (
        <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${v}%`, background: `linear-gradient(${a}, ${a}22)` }} />
      ))}
    </div>
  );
}

function Body({ p }: { p: Project }) {
  const a = p.accent;
  switch (p.mock) {
    case "mail":
      return (
        <>
          <div className="flex gap-[3%]">
            <Stat label="Sent" value="128,400" a={a} />
            <Stat label="Opened" value="46.2%" a={a} />
            <Stat label="Bounced" value="0.8%" a={a} />
          </div>
          <div className="flex flex-1 flex-col gap-1 rounded-md border border-white/5 bg-white/[.02] p-[3%]">
            {["Diwali Sale Campaign", "Product Launch", "Weekly Newsletter", "Re-engagement", "Welcome Series"].map((s, i) => (
              <div key={s} className="flex items-center justify-between border-b border-white/5 py-1">
                <span>{s}</span>
                <span className="rounded-full px-1.5" style={{ background: i % 2 ? "#ffffff14" : `${a}33`, color: i % 2 ? "#fff9" : a }}>
                  {i % 2 ? "Scheduled" : "Sent"}
                </span>
              </div>
            ))}
          </div>
        </>
      );
    case "chat":
      return (
        <div className="flex flex-1 flex-col justify-end gap-1.5 rounded-md border border-white/5 bg-white/[.02] p-[3%]">
          {["Hey! Is the build live?", "Yes, deployed 2 min ago 🚀", "Looks amazing", "Shipping the next feature tonight"].map((m, i) => (
            <div key={i} className={`max-w-[65%] rounded-lg px-2 py-1 ${i % 2 ? "self-end text-white" : "self-start bg-white/10"}`} style={i % 2 ? { background: a } : undefined}>
              {m}
            </div>
          ))}
          <div className="mt-1 rounded-full border border-white/10 px-2 py-1 text-white/30">Type a message…</div>
        </div>
      );
    case "food":
      return (
        <div className="grid flex-1 grid-cols-3 gap-[3%]">
          {["Margherita", "Farmhouse", "Peri Peri", "Paneer Tikka", "Veggie", "Cheese Burst"].map((n, i) => (
            <div key={n} className="flex flex-col justify-end rounded-md p-[6%]" style={{ background: `linear-gradient(160deg, ${a}${i % 2 ? "55" : "88"}, #111)` }}>
              <span className="font-semibold text-white">{n}</span>
              <span className="text-white/60">₹{199 + i * 50}</span>
            </div>
          ))}
        </div>
      );
    case "crm":
      return (
        <div className="grid flex-1 grid-cols-3 gap-[3%]">
          {["New leads", "In progress", "Won"].map((col, ci) => (
            <div key={col} className="flex flex-col gap-1 rounded-md border border-white/5 bg-white/[.02] p-[5%]">
              <span className="text-white/50">{col}</span>
              {Array.from({ length: 4 - ci }).map((_, i) => (
                <div key={i} className="rounded border-l-2 bg-white/5 px-1.5 py-1" style={{ borderColor: a }}>
                  Client #{ci * 4 + i + 12}
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    case "plugin":
      return (
        <div className="flex flex-1 flex-col gap-1.5 rounded-md bg-white p-[3%] text-[#1d2327]">
          {["How do I install the plugin?", "Can I customise the colours?", "Does it work with any theme?", "Is it translation ready?"].map((q, i) => (
            <div key={q} className="rounded border border-black/10 px-2 py-1.5">
              <div className="flex justify-between font-semibold">
                {q}
                <span style={{ color: a }}>{i === 0 ? "−" : "+"}</span>
              </div>
              {i === 0 && <div className="mt-1 text-black/50">Upload, activate, and drop the shortcode anywhere.</div>}
            </div>
          ))}
        </div>
      );
    case "social":
      return (
        <div className="flex flex-1 gap-[3%]">
          <div className="flex flex-1 flex-col rounded-md border border-white/5 bg-white/[.02] p-[3%]">
            <div className="mb-1 flex items-center gap-1">
              <span className="h-3 w-3 rounded-full" style={{ background: a }} /> chandan.dev
            </div>
            <div className="flex-1 rounded" style={{ background: `linear-gradient(135deg, ${a}, #f59e0b)` }} />
            <div className="mt-1">♥ 1,284 likes</div>
          </div>
          <div className="grid w-[35%] grid-cols-2 gap-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded" style={{ background: `${a}${(30 + i * 12).toString(16)}` }} />
            ))}
          </div>
        </div>
      );
    case "code":
      return (
        <div className="flex-1 rounded-md border border-white/5 bg-[#0a0a0c] p-[3%] font-mono leading-relaxed">
          {[
            ["Route", "::get('/dashboard', [DashboardController::class, 'index']);"],
            ["const", " ripple = new Ripple(canvas, { damping: 0.98 });"],
            ["public", " function store(Request $request) {"],
            ["  return", " response()->json($order, 201);"],
            ["}", ""],
          ].map(([k, r], i) => (
            <div key={i}>
              <span style={{ color: a }}>{k}</span>
              <span className="text-white/60">{r}</span>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <>
          <div className="flex gap-[3%]">
            <Stat label="Patients" value="2,481" a={a} />
            <Stat label="Appointments" value="342" a={a} />
            <Stat label="Satisfaction" value="98%" a={a} />
          </div>
          <Bars a={a} />
        </>
      );
  }
}
