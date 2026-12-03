
import ChatContainer from "../components/ChatContainer";
import NoChatSelected from "../components/NoChatSelected";
import Sidebar from "../components/Sidebar";
import { useChatStore } from "../store/useChatStore";

const Home = () => {
  const selectedUser = useChatStore((state) => state.selectedUser);

  return (
    <main className="flex min-h-[calc(100dvh-64px)] items-center justify-center px-2 py-3 sm:px-4 sm:py-4 lg:px-6">
      <section className="glass-panel mx-auto flex h-[calc(100dvh-88px)] min-h-[480px] w-full max-w-[1500px] overflow-hidden rounded-2xl shadow-2xl shadow-black/30 sm:h-[calc(100dvh-96px)] sm:rounded-3xl">
        <div className="flex min-h-0 w-full overflow-hidden">
          <Sidebar />

          <div className="min-w-0 flex-1 overflow-hidden">
            {selectedUser ? (
              <ChatContainer />
            ) : (
              <NoChatSelected />
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
