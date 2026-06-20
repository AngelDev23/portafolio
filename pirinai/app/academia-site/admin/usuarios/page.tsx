import { requireAcademyAdmin } from "@/lib/academy-admin"
import { createAdminClient } from "@/lib/supabase/admin"
import { CustomSelect } from "@/components/academia/custom-select"
import {
  deleteSubscription,
  revokeSubscription,
  saveSubscription,
} from "../actions"
import {
  elevatedCardClassName,
  formatDate,
  inputClassName,
  isSubscriptionCurrent,
  primaryButtonClassName,
  sectionCardClassName,
  textareaClassName,
  toDatetimeLocal,
} from "../_shared"
import { AdminShell } from "../_shell"
import { UsuariosPagination, UsuariosSearchForm } from "./usuarios-controls"

export const metadata = {
  title: "Usuarios | Admin · Pirinai Academy",
  robots: { index: false, follow: false },
}

const USERS_PER_PAGE = 50

type SearchParams = Promise<{ page?: string; q?: string }>

type Subscription = {
  user_id: string
  plan: "monthly" | "lifetime"
  is_active: boolean
  starts_at: string
  expires_at: string | null
  notes: string | null
  updated_at: string
}

type Student = {
  id: string
  email: string
  createdAt: string | undefined
  lastSignInAt: string | null
  subscription: Subscription | null
}

async function getStudents(
  page: number,
  query: string,
): Promise<{ students: Student[]; totalUsers: number; totalPages: number }> {
  const supabase = createAdminClient()
  const { data, error } = await supabase.auth.admin.listUsers({
    page,
    perPage: USERS_PER_PAGE,
  })
  if (error) throw new Error(`No se pudieron cargar los alumnos: ${error.message}`)

  const users = data.users.filter((u) => {
    if (!query) return true
    return `${u.email ?? ""} ${u.id}`.toLowerCase().includes(query.toLowerCase())
  })

  const userIds = users.map((u) => u.id)
  const { data: subscriptions } = userIds.length
    ? await supabase
        .from("user_subscriptions")
        .select("user_id, plan, is_active, starts_at, expires_at, notes, updated_at")
        .in("user_id", userIds)
    : { data: [] as Subscription[] }

  const subById = new Map(
    (subscriptions as Subscription[]).map((s) => [s.user_id, s]),
  )

  return {
    students: users.map((u) => ({
      id: u.id,
      email: u.email ?? "Sin email",
      createdAt: u.created_at,
      lastSignInAt: u.last_sign_in_at ?? null,
      subscription: subById.get(u.id) ?? null,
    })),
    totalUsers: data.total,
    totalPages: Math.max(1, Math.ceil(data.total / USERS_PER_PAGE)),
  }
}

export default async function AdminUsuariosPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const adminUser = await requireAcademyAdmin()
  const params = await searchParams
  const page = Math.max(1, Number(params.page ?? "1") || 1)
  const query = params.q?.trim() ?? ""

  const { students, totalPages, totalUsers } = await getStudents(page, query)

  // Si el user fuerza ?page=N con N>totalPages, el render muestra "sin alumnos"
  // y la paginación les deja volver atrás. No hacemos redirect server-side
  // porque el path /academia-site/* depende del contexto y no podemos
  // resolverlo limpio en server.

  const subscribedCount = students.filter((s) => isSubscriptionCurrent(s.subscription)).length

  return (
    <AdminShell
      adminEmail={adminUser.email ?? null}
      title="Usuarios y suscripciones"
      subtitle={`${students.length} alumnos en esta página · ${totalUsers} usuarios en Supabase Auth · ${subscribedCount} suscritos activos.`}
      backHref="/admin"
    >
      <section className={`${sectionCardClassName} p-4 sm:p-6`}>
        <UsuariosSearchForm defaultQuery={query} />

        <div className="space-y-4">
          {students.map((student) => {
            const subscription = student.subscription
            const isCurrent = isSubscriptionCurrent(subscription)
            const defaultPlan = subscription?.plan ?? "monthly"

            return (
              <article key={student.id} className={`${elevatedCardClassName} p-4`}>
                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(520px,1.25fr)]">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="font-semibold text-foreground">{student.email}</h2>
                        <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                          {student.id}
                        </p>
                      </div>
                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                          isCurrent
                            ? "bg-emerald-400/15 text-emerald-200"
                            : "bg-amber-400/15 text-amber-100"
                        }`}
                      >
                        {isCurrent ? "Suscrito" : "No suscrito"}
                      </span>
                    </div>

                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Alta</dt>
                        <dd>{formatDate(student.createdAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Último acceso</dt>
                        <dd>{formatDate(student.lastSignInAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Plan actual</dt>
                        <dd className="capitalize">
                          {subscription?.plan === "lifetime"
                            ? "De por vida"
                            : subscription?.plan === "monthly"
                              ? "Mensual"
                              : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Vence</dt>
                        <dd>{formatDate(subscription?.expires_at)}</dd>
                      </div>
                    </dl>

                    {subscription?.notes ? (
                      <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-muted-foreground">
                        {subscription.notes}
                      </p>
                    ) : null}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <form action={saveSubscription} className="grid gap-3 md:grid-cols-2">
                      <input type="hidden" name="userId" value={student.id} />
                      <div className="space-y-1 text-sm">
                        <span className="text-muted-foreground">Plan</span>
                        <CustomSelect
                          name="plan"
                          defaultValue={defaultPlan}
                          options={[
                            { value: "monthly", label: "Mensual" },
                            { value: "lifetime", label: "De por vida" },
                          ]}
                        />
                      </div>
                      <label className="space-y-1 text-sm">
                        <span className="text-muted-foreground">Inicio</span>
                        <input
                          type="datetime-local"
                          name="startsAt"
                          defaultValue={toDatetimeLocal(subscription?.starts_at)}
                          className={inputClassName("w-full")}
                        />
                      </label>
                      <label className="space-y-1 text-sm md:col-span-2">
                        <span className="text-muted-foreground">
                          Vencimiento (vacío = de por vida / sin vencimiento)
                        </span>
                        <input
                          type="datetime-local"
                          name="expiresAt"
                          defaultValue={toDatetimeLocal(subscription?.expires_at)}
                          className={inputClassName("w-full")}
                        />
                      </label>
                      <label className="space-y-1 text-sm md:col-span-2">
                        <span className="text-muted-foreground">Notas</span>
                        <textarea
                          name="notes"
                          defaultValue={subscription?.notes ?? ""}
                          rows={2}
                          placeholder="Pago confirmado, referencia bancaria, etc."
                          className={textareaClassName("w-full")}
                        />
                      </label>
                      <div className="flex flex-wrap gap-2 md:col-span-2">
                        <button className={primaryButtonClassName}>Guardar / activar</button>
                      </div>
                    </form>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <form action={revokeSubscription}>
                        <input type="hidden" name="userId" value={student.id} />
                        <button
                          disabled={!subscription}
                          className="cursor-pointer rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200 backdrop-blur-sm transition-all hover:border-amber-400/50 hover:bg-amber-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Revocar
                        </button>
                      </form>
                      <form action={deleteSubscription}>
                        <input type="hidden" name="userId" value={student.id} />
                        <button
                          disabled={!subscription}
                          className="rounded-full border border-red-400/30 bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 backdrop-blur-sm transition-all hover:border-red-400/50 hover:bg-red-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Eliminar sub
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}

          {students.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-muted-foreground">
              No hay alumnos en esta página.
            </div>
          ) : null}
        </div>
      </section>

      <UsuariosPagination page={page} totalPages={totalPages} query={query} />
    </AdminShell>
  )
}
