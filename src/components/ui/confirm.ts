// Substitui window.confirm: <dialog> nativo já prende o foco, fecha com Esc e devolve o foco.
export function confirmDialog(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.className =
      "m-auto w-[min(26rem,calc(100vw-2rem))] border border-gameda-border bg-gameda-surface p-5 text-gameda-text shadow-lg backdrop:bg-gameda-text/40";
    const text = document.createElement("p");
    text.className = "text-sm leading-relaxed";
    text.textContent = message;
    const actions = document.createElement("form");
    actions.method = "dialog";
    actions.className = "mt-5 flex justify-end gap-3";
    const cancel = document.createElement("button");
    cancel.value = "cancel";
    cancel.textContent = "Cancelar";
    cancel.className =
      "cursor-pointer rounded-md px-4 py-2 text-sm font-semibold hover:bg-gameda-sage/50";
    const ok = document.createElement("button");
    ok.value = "ok";
    ok.textContent = "Confirmar";
    ok.className =
      "cursor-pointer rounded-md bg-gameda-primary px-5 py-2 text-sm font-semibold text-[#F5F0E6] hover:bg-gameda-primary-dark";
    actions.append(cancel, ok);
    dialog.append(text, actions);
    dialog.addEventListener("close", () => {
      resolve(dialog.returnValue === "ok");
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
    cancel.focus(); // ação destrutiva: o foco começa em Cancelar
  });
}
