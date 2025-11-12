// ...existing code...
import Controller from "sap/ui/core/mvc/Controller";
import Dialog from "sap/m/Dialog";
import MessageToast from "sap/m/MessageToast";
import MessageBox from "sap/m/MessageBox";
import Table from "sap/m/Table";

export default class Master extends Controller {
  private creationDialog!: Dialog;
  private table!: Table;

  public onInit(): void {
    this.table = this.byId("idProductsTable") as Table;
  }

  public onSelectionChange(): void {
    const hasSel =
      (this.table.getSelectedContexts && this.table.getSelectedContexts().length > 0) ||
      (this.table.getSelectedItems && this.table.getSelectedItems().length > 0);
    const btn: any = this.byId("btnTranslate");
    if (btn) btn.setEnabled(!!hasSel);
  }

  public addIcon(): void {
    const dlg: any = this.byId("createDialog");
    if (!dlg) return;
    (this.byId("inputIcon") as any).setValue("");
    (this.byId("inputWhere") as any).setValue("");
    (this.byId("inputLanguage") as any).setValue("");
    (this.byId("inputTranslation") as any).setValue("");
    dlg.open();
  }

  // updated save() with correct fallback URL and credentials
  public async save(): Promise<void> {
    const icon = String((this.byId("inputIcon") as any).getValue() || "").trim();
    const where = String((this.byId("inputWhere") as any).getValue() || "").trim();
    const language = String((this.byId("inputLanguage") as any).getValue() || "").trim();
    const translation = String((this.byId("inputTranslation") as any).getValue() || "").trim();

    if (!icon || !where) {
      MessageBox.error("Please fill required fields: Icon and Where abouts.");
      return;
    }

    const payload: any = {
      symbol: icon,
      whereFound: where,
      language: language || null,
      translation: translation || ""
    };

    const model: any = this.getView().getModel();
    try {
      if (model && typeof model.create === "function") {
        // use framework create if available
        const result = model.create("/Symbols", payload);
        if (result && typeof result.then === "function") await result;
      } else {
        // fallback: post to the CDS OData V4 admin service root
        const base = `${location.origin}/odata/v4/admin`;
        const url = `${base.replace(/\/$/, "")}/Symbols`;
        await fetch(url, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      MessageToast.show("Symbol created");
      this.closeDialog();
      const binding = this.table.getBinding("items");
      if (binding && typeof binding.refresh === "function") binding.refresh();
    } catch (e: any) {
      MessageBox.error(e?.message || String(e));
    }
  }

  public closeDialog(): void {
    const dlg: any = this.byId("createDialog");
    if (dlg && dlg.close) dlg.close();
  }

  public async translate(): Promise<void> {
  }
}
