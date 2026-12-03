import { useState } from "react";
import { useSelector } from "react-redux";
import Login from "./Login";
import SideBar from "../components/SideBar";
import ChatSection from "../components/ChatSection";
import Artifact from "../components/Artifact";

function Home() {
  const { userData } = useSelector((state) => state.user);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (!userData) return <Login />;

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-[#09090F]">
      <SideBar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      <ChatSection sidebarCollapsed={sidebarCollapsed} />
      <Artifact />
    </div>
  );
}

export default Home;
