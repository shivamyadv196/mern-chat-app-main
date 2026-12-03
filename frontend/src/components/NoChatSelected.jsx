
import {
  MessageCircle,
  ShieldCheck,
  Image,
  Zap,
} from "lucide-react";

const NoChatSelected = () => {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center overflow-y-auto px-5 py-10 text-center">
      {/* Illustration */}
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex size-28 items-center justify-center rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 shadow-2xl shadow-violet-950/30">
          <MessageCircle className="size-12 text-violet-300" />

          <span className="absolute -right-3 -top-3 flex size-10 items-center justify-center rounded-xl border border-white/10 bg-[#202438]">
            <Zap className="size-5 text-amber-300" />
          </span>
        </div>

        <span className="absolute -bottom-3 -left-3 flex size-10 items-center justify-center rounded-xl border border-white/10 bg-[#202438]">
          <Image className="size-5 text-sky-300" />
        </span>
      </div>

      {/* Heading */}
      <div className="max-w-md">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Your conversations,
          <span className="block text-violet-400">
            all in one place.
          </span>
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Select someone from your contacts and start a conversation.
          Share messages and stay connected in real time.
        </p>
      </div>

      {/* Feature highlights */}
      <div className="mt-9 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 text-left">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10">
            <MessageCircle className="size-5 text-violet-300" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Real-time chat
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Instant conversations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 text-left">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
            <ShieldCheck className="size-5 text-emerald-300" />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-200">
              Private space
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Chat with your contacts
            </p>
          </div>
        </div>
      </div>

      <p className="mt-8 text-xs text-slate-600">
        SELECT A CONVERSATION TO GET STARTED
      </p>
    </div>
  );
};

export default NoChatSelected;
