import { Routes, Route } from "react-router-dom";
import MainLayout from "@/components/layout/MainLayout";
import HomePage from "@/pages/HomePage";
import Counterparties from "@/pages/Counterparties";
import Inbox from "@/pages/Inbox";
import Outbox from "@/pages/Outbox";
import InboxCreate from "@/pages/InboxCreate";
import OutboxCreate from "@/pages/OutboxCreate";
export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/counterparties" element={<Counterparties />} />
        <Route path="/inbox" element={<Inbox />} />
        <Route path="/inbox/create" element={<InboxCreate />} />
        <Route path="/outbox" element={<Outbox />} />
        <Route path="/outbox/create" element={<OutboxCreate />} />
      </Route>
    </Routes>
  );
}
