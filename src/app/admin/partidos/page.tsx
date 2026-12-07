import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/AdminForm";
import { AdminNotice } from "@/components/AdminNotice";
import { AdminSubmitButton } from "@/components/AdminSubmitButton";
import { MatchAttendanceFields } from "@/components/MatchAttendanceFields";
import { MatchCoverPicker } from "@/components/MatchCoverPicker";
import { MatchGoalsFields } from "@/components/MatchGoalsFields";
import { isAdminAuthenticated } from "@/lib/auth";
import { getData } from "@/lib/data";
import { sortPhotosNewestFirst } from "@/lib/photos";
import type { SeedChampionship } from "@/lib/types";
import { createMatchAction, updateMatchAction } from "../actions";

function latestChampionshipName(championships: SeedChampionship[]) {
  if (championships.length === 0) return "";
  let best = championships.length - 1;
  let bestScore = -Infinity;
  championships.forEach((championship, index) => {
    const parsed = championship.createdAt
      ? Date.parse(championship.createdAt)
      : Number.NaN;
    const score = Number.isFinite(parsed) ? parsed : index;
    if (score >= bestScore) {
      bestScore = score;
      best = index;
    }
  });
  return championships[best]?.name ?? "";
}

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function AdminPartidosPage({
  searchParams,
}: {
  searchParams: Promise<{
    edit?: string;
    error?: string;
    gf?: string;
    gs?: string;
    imported?: string;
    photosError?: string;
    saved?: string;
  }>;
}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  const { edit, error, gf, gs, imported, photosError, saved } =
    await searchParams;
  const data = await getData();
  const defaultChampionship = latestChampionshipName(data.championships);
  const editIndex = edit ? Number(edit) : null;
  const editing =
    editIndex != null
      ? data.matches.find((m) => m.index === editIndex)
      : null;
  const editingGoals =
    editIndex != null
      ? data.goals.filter((g) => g.matchIndex === editIndex)
      : [];
  const editingAttendance =
    editIndex != null
      ? Object.fromEntries(
          data.attendances
            .filter((a) => a.matchIndex === editIndex)
            .map((a) => [a.player, a.status]),
        )
      : {};
  const editingPhotos =
    editIndex != null
      ? sortPhotosNewestFirst(
          (data.photos ?? []).filter((p) => p.matchIndex === editIndex),
          data.matches,
        )
      : [];

  const playerOpts = data.players.map((p) => ({
    name: p.name,
    slug: p.slug,
  }));

  const sorted = [...data.matches].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );

  return (
    <div className="space-y-6">
      {error === "goals" ? (
        <AdminNotice tone="error">
          No se pudo guardar: los goles a favor
          {gf != null ? ` (${gf})` : ""} deben coincidir con la cantidad de
          goleadores
          {gs != null ? ` (${gs})` : ""}.
        </AdminNotice>
      ) : null}
      {saved === "creado" && imported == null ? (
        <AdminNotice>Partido creado.</AdminNotice>
      ) : null}
      {saved === "1" && imported == null ? (
        <AdminNotice>Partido guardado.</AdminNotice>
      ) : null}
      {imported != null ? (
        <AdminNotice>
          {Number(imported) > 0
            ? `Se guardaron ${imported} fotos del álbum en este partido.`
            : "El álbum no tiene fotos para guardar."}
        </AdminNotice>
      ) : null}
      {photosError === "format" ? (
        <AdminNotice tone="error">
          El link quedó guardado, pero no es un álbum de Liga Pro. Tiene que
          ser del estilo https://www.ligapro.uy/galeria/album/123.
        </AdminNotice>
      ) : null}
      {photosError === "fetch" ? (
        <AdminNotice tone="error">
          El link quedó guardado, pero no se pudieron descargar las fotos.
        </AdminNotice>
      ) : null}
      {!editing ? (
        <form
          action={createMatchAction}
          className="surface space-y-3 rounded-2xl p-5"
        >
          <h2 className="display text-2xl text-blue-deep">Nuevo partido</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-sm">
              Rival
              <input
                name="rival"
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                placeholder="Nombre del rival"
              />
            </label>
            <label className="text-sm">
              Campeonato
              <select
                name="championship"
                required
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                defaultValue={defaultChampionship}
              >
                {data.championships.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Fecha
              <input
                type="date"
                name="date"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm">
              Jornada
              <input
                type="number"
                name="jornada"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Cancha
              <input
                name="pitch"
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <div className="grid grid-cols-2 gap-3 md:col-span-2">
              <label className="text-sm">
                Goles a favor
                <input
                  type="number"
                  name="goalsFor"
                  defaultValue={0}
                  min={0}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                />
              </label>
              <label className="text-sm">
                Goles en contra
                <input
                  type="number"
                  name="goalsAgainst"
                  defaultValue={0}
                  min={0}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                />
              </label>
            </div>
            <label className="text-sm md:col-span-2">
              YouTube URL
              <input
                name="youtubeUrl"
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Álbum Liga Pro
              <input
                name="ligaproAlbumUrl"
                placeholder="https://www.ligapro.uy/galeria/album/..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
              <span className="mt-1 block text-xs opacity-70">
                Al guardar se importan las fotos de ese álbum.
              </span>
            </label>
            <MatchGoalsFields goalsFor={0} players={playerOpts} />
            <MatchAttendanceFields players={playerOpts} />
          </div>
          <AdminSubmitButton pendingLabel="Creando partido…">
            Crear partido
          </AdminSubmitButton>
        </form>
      ) : null}

      {editing ? (
        <AdminForm
          key={`match-edit-${editing.index}`}
          action={updateMatchAction}
          success={null}
          className="surface space-y-3 rounded-2xl p-5"
        >
          <h2 className="display text-2xl text-blue-deep">
            Editar vs {editing.rival}
          </h2>
          <input type="hidden" name="index" value={editing.index} />
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-sm">
              Rival
              <input
                name="rival"
                defaultValue={editing.rival}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                required
              />
            </label>
            <label className="text-sm">
              Campeonato
              <select
                name="championship"
                defaultValue={editing.championship}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              >
                {data.championships.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Fecha
              <input
                type="date"
                name="date"
                defaultValue={editing.date ?? ""}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm">
              Jornada
              <input
                type="number"
                name="jornada"
                defaultValue={editing.jornada ?? ""}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Cancha
              <input
                name="pitch"
                defaultValue={editing.pitch ?? ""}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <div className="grid grid-cols-2 gap-3 md:col-span-2">
              <label className="text-sm">
                Goles a favor
                <input
                  type="number"
                  name="goalsFor"
                  defaultValue={editing.goalsFor}
                  min={0}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                />
              </label>
              <label className="text-sm">
                Goles en contra
                <input
                  type="number"
                  name="goalsAgainst"
                  defaultValue={editing.goalsAgainst}
                  min={0}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2"
                />
              </label>
            </div>
            <label className="text-sm md:col-span-2">
              YouTube URL
              <input
                name="youtubeUrl"
                defaultValue={editing.youtubeUrl ?? ""}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
            </label>
            <label className="text-sm md:col-span-2">
              Álbum Liga Pro
              <input
                name="ligaproAlbumUrl"
                defaultValue={editing.ligaproAlbumUrl ?? ""}
                placeholder="https://www.ligapro.uy/galeria/album/..."
                className="mt-1 w-full rounded-lg border border-line px-3 py-2"
              />
              <span className="mt-1 block text-xs opacity-70">
                Al guardar se importan las fotos de ese álbum.
              </span>
            </label>
            <MatchCoverPicker
              photos={editingPhotos.map((p) => ({
                imageUrl: p.imageUrl,
                caption: p.caption,
              }))}
              initialUrl={editing.coverImageUrl}
            />
            <MatchGoalsFields
              goalsFor={editing.goalsFor}
              initialGoals={editingGoals}
              players={playerOpts}
            />
            <MatchAttendanceFields
              players={playerOpts}
              initialByPlayer={editingAttendance}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <AdminSubmitButton pendingLabel="Guardando partido…">
              Guardar partido
            </AdminSubmitButton>
            <Link
              href="/admin/partidos"
              className="rounded-full border border-line px-4 py-2 text-sm"
            >
              Cancelar
            </Link>
          </div>
        </AdminForm>
      ) : null}

      <div className="surface overflow-hidden rounded-2xl">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-deep text-white">
            <tr>
              <th className="px-3 py-2 text-left">Fecha</th>
              <th className="px-3 py-2 text-left">Rival</th>
              <th className="px-3 py-2 text-left">Torneo</th>
              <th className="px-3 py-2">Marcador</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.index} className="border-b border-line">
                <td className="px-3 py-2">{m.date ?? "—"}</td>
                <td className="px-3 py-2 font-semibold">{m.rival}</td>
                <td className="px-3 py-2">{m.championship}</td>
                <td className="px-3 py-2 text-center">
                  {m.goalsFor}-{m.goalsAgainst}
                </td>
                <td className="px-3 py-2 text-right">
                  <Link
                    href={`/admin/partidos?edit=${m.index}`}
                    className="font-semibold text-blue"
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
