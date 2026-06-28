import { app } from "../../scripts/app.js";

const NODE_TYPE = "PromptStyleSelector";

/* ═══════════════════════════════════════════════════════════════════════════
   Searchable dropdown overlay
   ═══════════════════════════════════════════════════════════════════════════ */
class SearchDropdown {
  /**
   * @param {object} opts
   * @param {string[]} opts.options   - All selectable values
   * @param {string}   opts.current   - Currently selected value
   * @param {number}   opts.anchorX   - Screen X to anchor the popup
   * @param {number}   opts.anchorY   - Screen Y to anchor the popup
   * @param {function} opts.onSelect  - Called with the chosen value
   */
  constructor({ options, current, anchorX, anchorY, onSelect }) {
    /* ── container ── */
    const el = (this.el = document.createElement("div"));
    Object.assign(el.style, {
      position: "fixed",
      left: `${anchorX}px`,
      top: `${anchorY}px`,
      zIndex: "99999",
      background: "#1a1a1a",
      border: "1px solid #555",
      borderRadius: "7px",
      padding: "6px",
      minWidth: "150px",
      maxWidth: "420px",
      boxShadow: "0 6px 24px rgba(0,0,0,.75)",
      fontFamily: "sans-serif",
    });

    /* ── search input ── */
    const inp = document.createElement("input");
    inp.type = "text";
    inp.placeholder = "🔍  Search…";
    Object.assign(inp.style, {
      width: "100%",
      boxSizing: "border-box",
      padding: "5px 9px",
      marginBottom: "5px",
      background: "#2b2b2b",
      color: "#eee",
      border: "1px solid #555",
      borderRadius: "4px",
      fontSize: "12px",
      outline: "none",
    });

    /* ── scrollable list ── */
    const list = document.createElement("div");
    list.style.maxHeight = "210px";
    list.style.overflowY = "auto";

    const render = (query = "") => {
      list.innerHTML = "";
      const q = query.toLowerCase();
      const hits = options.filter((o) => o.toLowerCase().includes(q));

      if (!hits.length) {
        const msg = document.createElement("div");
        msg.textContent = "No results";
        Object.assign(msg.style, {
          padding: "5px 9px",
          color: "#666",
          fontSize: "12px",
        });
        list.appendChild(msg);
        return;
      }

      for (const opt of hits) {
        const row = document.createElement("div");
        const isSel = opt === current;
        row.textContent = opt;
        Object.assign(row.style, {
          padding: "5px 9px",
          cursor: "pointer",
          borderRadius: "4px",
          fontSize: "12px",
          color: isSel ? "#fff" : "#ccc",
          background: isSel ? "#3a3a3a" : "transparent",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        });
        row.onmouseenter = () => (row.style.background = "#3a3a3a");
        row.onmouseleave = () =>
          (row.style.background = isSel ? "#3a3a3a" : "transparent");
        row.onmousedown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          onSelect(opt);
          this.close();
        };
        list.appendChild(row);
      }
    };

    inp.oninput = () => render(inp.value);
    inp.onkeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this.close();
      }
    };

    render();
    el.append(inp, list);
    document.body.appendChild(el);

    /* ── flip if outside viewport ── */
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 8)
      el.style.top = `${anchorY - r.height}px`;
    if (r.right > window.innerWidth - 8)
      el.style.left = `${anchorX - r.width}px`;

    inp.focus();

    /* ── close on outside click ── */
    this._handler = (e) => {
      if (!el.contains(e.target)) this.close();
    };
    setTimeout(() => document.addEventListener("mousedown", this._handler), 0);
  }

  close() {
    this.el.remove();
    document.removeEventListener("mousedown", this._handler);
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   Patch a widget so clicking it opens a SearchDropdown instead of the
   default LiteGraph context-menu combo list.

   Strategy:
     1. Rename the widget type away from "combo" so LiteGraph's built-in
        combo handler is skipped during processMouseDown.
     2. Supply widget.draw() so LiteGraph still renders it correctly.
     3. Supply widget.mouse() to open our searchable overlay.
   ═══════════════════════════════════════════════════════════════════════════ */
function makeSearchable(widget, node) {
  /* 1 ── rename type */
  widget.type = "pss_search_combo";

  /* 2 ── custom draw (replicates the default combo appearance) */
  widget.draw = function (ctx, graphNode, widget_width, y, H) {
    const margin = 15;
    const padding = 5;

    /* background */
    ctx.fillStyle = LiteGraph.WIDGET_BGCOLOR ?? "#222";
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(margin, y, widget_width - margin * 2, H, [4]);
    } else {
      ctx.rect(margin, y, widget_width - margin * 2, H);
    }
    ctx.fill();

    /* outline */
    ctx.strokeStyle = LiteGraph.WIDGET_OUTLINE_COLOR ?? "#444";
    ctx.lineWidth = 1;
    ctx.stroke();

    /* label */
    ctx.fillStyle = LiteGraph.WIDGET_SECONDARY_TEXT_COLOR ?? "#888";
    ctx.font = `${LiteGraph.NODE_SUBTEXT_SIZE ?? 11}px Arial`;
    ctx.textAlign = "left";
    ctx.fillText(widget.label || widget.name, margin + padding, y + H * 0.72);

    /* value */
    ctx.fillStyle = LiteGraph.WIDGET_TEXT_COLOR ?? "#ddd";
    ctx.font = `${LiteGraph.NODE_SUBTEXT_SIZE ?? 11}px Arial`;
    ctx.textAlign = "right";
    const maxW = widget_width - margin * 2 - padding * 2 - 14;
    ctx.save();
    ctx.rect(margin + padding, y, maxW, H);
    ctx.clip();
    ctx.fillText(
      widget.value ?? "",
      widget_width - margin - padding - 12,
      y + H * 0.72,
    );
    ctx.restore();

    /* drop-arrow */
    ctx.fillStyle = LiteGraph.WIDGET_TEXT_COLOR ?? "#ddd";
    ctx.font = "10px Arial";
    ctx.textAlign = "right";
    ctx.fillText("▾", widget_width - margin - 2, y + H * 0.72);
  };

  /* 3 ── mouse handler */
  widget.mouse = function (e, pos, graphNode) {
    if (e.type !== "mousedown" || e.button !== 0) return false;

    new SearchDropdown({
      options: widget.options?.values ?? [],
      current: widget.value,
      anchorX: e.clientX,
      anchorY: e.clientY,
      onSelect: (val) => {
        widget.value = val;
        widget.callback?.(val, app.canvas, graphNode, pos, e);
        graphNode.setDirtyCanvas(true, true);
      },
    });
    return true; // prevent default LiteGraph handling
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Fetch fresh style names from the server whenever the selected CSV changes
   ═══════════════════════════════════════════════════════════════════════════ */
async function reloadStyles(node, styleW, csvFile) {
  if (!csvFile || csvFile === "none") {
    styleW.options.values = ["none"];
    styleW.value = "none";
    node.setDirtyCanvas(true, true);
    return;
  }
  try {
    const res = await fetch(
      `/prompt_style_selector/styles?file=${encodeURIComponent(csvFile)}`,
    );
    if (!res.ok) return;
    const names = await res.json();

    styleW.options.values = names.length ? names : ["none"];
    if (!names.includes(styleW.value)) {
      styleW.value = names[0] ?? "none";
    }
    node.setDirtyCanvas(true, true);
  } catch (err) {
    console.error("[PromptStyleSelector] reloadStyles:", err);
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   Extension registration
   ═══════════════════════════════════════════════════════════════════════════ */
app.registerExtension({
  name: "MyPack.PromptStyleSelector",

  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_TYPE) return;

    const orig = nodeType.prototype.onNodeCreated;

    nodeType.prototype.onNodeCreated = async function () {
      orig?.apply(this, arguments);

      const csvW = this.widgets?.find((w) => w.name === "csv_file");
      const styleW = this.widgets?.find((w) => w.name === "style_name");
      if (!csvW || !styleW) return;

      /* patch both widgets to be searchable */
      makeSearchable(csvW, this);
      makeSearchable(styleW, this);

      /* when csv_file changes → reload the style list */
      csvW.callback = async (val, ...args) => {
        await reloadStyles(this, styleW, val);
      };

      /*
       * On node creation / workflow load:
       * The csv_file value is already set from the saved workflow,
       * so hydrate the style list right away.
       */
      if (csvW.value && csvW.value !== "none") {
        await reloadStyles(this, styleW, csvW.value);
      }
    };
  },
});
