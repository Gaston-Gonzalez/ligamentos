"use client";

import { useState } from "react";
import { createChampionshipAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/AdminForm";
import { AdminSubmitButton } from "@/components/AdminSubmitButton";

export function CreateChampionshipForm() {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-full bg-blue px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5"
      >
        {open ? "Cerrar formulario" : "Nuevo campeonato"}
      </button>
      {open ? (
        <AdminForm
          action={createChampionshipAction}
          success="Campeonato creado. Los partidos nuevos lo toman por defecto."
          className="admin-expand rounded-2xl border border-line bg-white/60 p-4"
        >
          <div className="grid gap-3 md:grid-cols-3">
            <label className="text-xs font-semibold text-muted">
              Nombre
              <input
                name="name"
                required
                placeholder="Apertura 27"
                className="mt-1 w-full rounded-lg border border-line px-2 py-1.5 text-sm font-semibold text-ink"
              />
            </label>
            <label className="text-xs font-semibold text-muted">
              URL campeonato Liga Pro
              <input
                name="ligaproUrl"
                placeholder="https://www.ligapro.uy/campeonatos/..."
                className="mt-1 w-full rounded-lg border border-line px-2 py-1.5 text-sm font-normal text-ink"
              />
            </label>
            <label className="text-xs font-semibold text-muted">
              URL galería / Drive
              <input
                name="ligaproGalleryUrl"
                placeholder="https://www.ligapro.uy/galeria/... o Drive"
                className="mt-1 w-full rounded-lg border border-line px-2 py-1.5 text-sm font-normal text-ink"
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <AdminSubmitButton pendingLabel="Creando…">
              Crear campeonato
            </AdminSubmitButton>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-line px-4 py-2 text-sm"
            >
              Cancelar
            </button>
          </div>
        </AdminForm>
      ) : null}
    </div>
  );
}
