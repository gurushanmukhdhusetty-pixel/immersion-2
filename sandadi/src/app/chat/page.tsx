import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { InboxList, loadInbox } from "@/components/inbox";
import { Empty, PageHead } from "@/components/ui";

export const metadata = { title: "Chats" };

export default async function Inbox() {
  const user = await requireUser(undefined, "/chat");
  const items = await loadInbox(user);
  return (
    <div className="container-x max-w-3xl py-12">
      <PageHead eyebrow="In-app chat" title={user.role === "CHOREOGRAPHER" ? "Enquiries" : "Your chats"}>
        Phone numbers and emails stay hidden until an advance is paid, so the booking stays protected.
      </PageHead>
      {items.length ? <div className="card p-2"><InboxList items={items} user={user} /></div> : (
        <Empty title="No conversations yet">{user.role === "CHOREOGRAPHER" ? "Enquiries from customers will appear here." : <>Start by <Link href="/post" className="font-semibold text-magenta">posting your requirement</Link>.</>}</Empty>
      )}
    </div>
  );
}
