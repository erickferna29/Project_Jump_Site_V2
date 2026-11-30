import type { ReactNode } from "react";

function PanelBotones({
  opciones,
}: {
  opciones: { texto: string; icono: ReactNode; accion: () => void }[];
}) {
  return (
    <div className="panel_botones">
      {opciones.map((o) => (
        <button
          key={o.texto}
          type="button"
          className="panel_boton"
          onClick={o.accion}
        >
          {o.icono}
          <span>{o.texto}</span>
        </button>
      ))}
    </div>
  );
}

export default PanelBotones;