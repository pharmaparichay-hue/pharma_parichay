import Link from "next/link";
import type { Metadata } from "next";
import {
  BadgeCheck, ChevronLeft, ChevronRight, Handshake, Lock, Search, ShieldCheck, Store, Trash2, UserCog,
} from "lucide-react";
import { getUser, isAdminEmail } from "@/lib/auth";
import { formatDate } from "@/lib/brand";
import { superUsers } from "@/lib/superadmin";
import {
  adminDeleteUserAction,
  adminRevokeSessionsAction,
} from "@/app/superadmin-actions";
import { AdminTabs } from "@/components/pp/admin-tabs";
import { ConfirmButton } from "@/components/pp/confirm-button";

export const metadata: Metadata = { title: "Users" };

const PAGE_SIZE = 15;

const FILTERS = [
  { key: "all", label: "All users" },
  { key: "admins", label: "Super admins" },
  { key: "owners", label: "Store owners" },
  { key: "agents", label: "Agents" },
];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.key === sp.filter)?.key ?? "all";
  const q = sp.q?.trim() || undefined;
  const me = await getUser();

  let allUsers = await superUsers(q);
  if (filter === "admins") allUsers = allUsers.filter((u) => isAdminEmail(u.email));
  if (filter === "agents") allUsers = allUsers.filter((u) => !isAdminEmail(u.email) && u.isAgent);
  if (filter === "owners") allUsers = allUsers.filter((u) => !isAdminEmail(u.email) && !u.isAgent);

  const totalPages = Math.max(1, Math.ceil(allUsers.length / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Number(sp.page) || 1));
  const startIdx = (page - 1) * PAGE_SIZE;
  const users = allUsers.slice(startIdx, startIdx + PAGE_SIZE);
  const pageHref = (p: number) =>
    `/admin/users?filter=${filter}${q ? `&q=${encodeURIComponent(q)}` : ""}&page=${p}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">Everyone who has logged in. Super admin access is controlled strictly via the <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">ADMIN_EMAILS</code> environment variable.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AdminTabs active={filter} tabs={FILTERS.map((f) => ({ key: f.key, label: f.label, href: `/admin/users?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}` }))} />
        <form className="relative w-full sm:w-auto" action="/admin/users">
          <input type="hidden" name="filter" value={filter} />
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Search e-mail" className="input-pp w-full py-2 pl-9 text-sm sm:w-64" />
        </form>
      </div>

      {users.length === 0 ? (
        <div className="card-pp p-10 text-center">
          <p className="text-lg font-bold">No users found</p>
          <p className="text-sm text-muted-foreground">Try a different search or filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">
            Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, allUsers.length)} of {allUsers.length} users
          </p>

          {/* Mobile cards (< md) */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => {
              const isMe = me?.email === u.email;
              const admin = isAdminEmail(u.email);
              return (
                <article key={u.id} className="card-pp space-y-2.5 p-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold break-all">
                        {u.email}
                        {isMe && <span className="chip chip-saffron ml-2">you</span>}
                      </p>
                      {u.storeNames.length > 0 && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          <Store className="mr-1 inline size-3" />
                          {u.storeNames.slice(0, 3).join(", ")}
                          {u.storeNames.length > 3 ? " …" : ""}
                        </p>
                      )}
                    </div>
                    {admin
                      ? <span className="chip chip-green"><ShieldCheck /> Super admin</span>
                      : u.isAgent
                        ? <span className="chip chip-saffron"><Handshake /> Agent</span>
                        : <span className="chip chip-grey"><UserCog /> Owner</span>}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>Stores: <strong className="text-ink">{u.liveStores ? `${u.liveStores} live · ` : ""}{u.stores}</strong></span>
                    <span>Sessions: <strong className="text-ink">{u.activeSessions}</strong></span>
                    <span>Joined {formatDate(u.created_at)}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {u.activeSessions > 0 && !isMe && (
                      <form action={adminRevokeSessionsAction}>
                        <input type="hidden" name="id" value={u.id} />
                        <button className="btn btn-outline px-2.5 py-1 text-xs">Revoke sessions</button>
                      </form>
                    )}
                    {!admin && u.stores > 0 && (
                      <span className="chip chip-amber"><Lock /> Has {u.stores} store{u.stores > 1 ? "s" : ""}</span>
                    )}
                    {!admin && u.stores === 0 && (
                      <ConfirmButton
                        action={adminDeleteUserAction}
                        confirm={`Delete ${u.email}? This cannot be undone.`}
                        inputs={[{ name: "id", value: String(u.id) }]}
                        btnClass="btn btn-outline px-2.5 py-1 text-xs text-red-600"
                      ><Trash2 /> Delete</ConfirmButton>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table (md+) */}
          <div className="card-pp hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-muted text-left text-xs text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3 text-right">Stores</th>
                  <th className="px-3 py-3 text-right">Active sessions</th>
                  <th className="px-3 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => {
                  const isMe = me?.email === u.email;
                  const admin = isAdminEmail(u.email);
                  return (
                    <tr key={u.id} className="hover:bg-mint">
                      <td className="px-5 py-3">
                        <p className="font-semibold">{u.email}{isMe && <span className="chip chip-saffron ml-2">you</span>}</p>
                        {u.storeNames.length > 0 && (
                          <p className="text-xs text-muted-foreground"><Store className="mr-1 inline size-3" />{u.storeNames.slice(0, 3).join(", ")}{u.storeNames.length > 3 ? " …" : ""}</p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {admin
                          ? <span className="chip chip-green"><ShieldCheck /> Super admin</span>
                          : u.isAgent
                            ? <span className="chip chip-saffron"><Handshake /> Agent</span>
                            : <span className="chip chip-grey"><UserCog /> Owner</span>}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold whitespace-nowrap">{u.liveStores ? `${u.liveStores} live · ` : ""}{u.stores}</td>
                      <td className="px-3 py-3 text-right font-semibold whitespace-nowrap">{u.activeSessions}</td>
                      <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{formatDate(u.created_at)}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {u.activeSessions > 0 && !isMe && (
                            <form action={adminRevokeSessionsAction}>
                              <input type="hidden" name="id" value={u.id} />
                              <button className="btn btn-ghost px-2.5 py-1 text-xs" title="Force log out all sessions">Revoke</button>
                            </form>
                          )}
                          {admin && <span className="text-xs text-muted-foreground">{isMe ? "you" : "via env"}</span>}
                          {!admin && u.stores > 0 && (
                            <span className="chip chip-amber" title="Reassign or delete this user's stores first"><Lock /> Has {u.stores} store{u.stores > 1 ? "s" : ""}</span>
                          )}
                          {!admin && u.stores === 0 && (
                            <ConfirmButton
                              action={adminDeleteUserAction}
                              confirm={`Delete ${u.email}? This cannot be undone.`}
                              inputs={[{ name: "id", value: String(u.id) }]}
                              btnClass="btn btn-ghost px-2.5 py-1 text-xs text-red-600"
                            ><Trash2 /> Delete</ConfirmButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs font-semibold text-muted-foreground">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className="btn btn-outline px-3 py-1.5 text-xs"><ChevronLeft /> Prev</Link>
              ) : (
                <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45"><ChevronLeft /> Prev</span>
              )}
              {page < totalPages ? (
                <Link href={pageHref(page + 1)} className="btn btn-outline px-3 py-1.5 text-xs">Next <ChevronRight /></Link>
              ) : (
                <span className="btn btn-outline cursor-not-allowed px-3 py-1.5 text-xs opacity-45">Next <ChevronRight /></span>
              )}
            </div>
          </div>
        )}
      </div>
      )}

      <p className="text-xs text-muted-foreground">
        <BadgeCheck className="mr-1 inline size-3.5" /> Deleting a user is blocked while they own any store — reassign or delete those stores first. Super admins can only be added or removed via <code className="rounded bg-muted px-1 font-mono">ADMIN_EMAILS</code>.
      </p>
    </div>
  );
}
