import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Box,
  Button,
  Chip,
  Paper,
  Skeleton,
  Stack,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";

const CAT_ALIASES = {
  electronics: "Electronics",
  electronic: "Electronics",
  gadgets: "Electronics",
  gadget: "Electronics",
  shirts: "Shirts",
  shirt: "Shirts",
};

const CAT_ICONS = {
  watches: "⌚",
  electronics: "⚡",
  accessories: "👜",
  shirts: "👕",
  shoes: "👟",
  fashion: "✦",
  jewellery: "💎",
  beauty: "✨",
  home: "🏠",
  trending: "🔥",
};

function cleanCategory(value) {
  const text = String(value || "").trim().replace(/\s+/g, " ");
  if (!text) return "";
  return CAT_ALIASES[text.toLowerCase()] || text;
}

function iconFor(name) {
  return CAT_ICONS[String(name || "").toLowerCase()] || "✦";
}

function readDomCategories() {
  const found = [];
  document.querySelectorAll("#cats button[data-c]").forEach((button) => {
    const raw = cleanCategory(button.dataset.c);
    if (!raw || raw.toLowerCase() === "all") return;
    if (!found.some((item) => item.name.toLowerCase() === raw.toLowerCase())) {
      found.push({ name: raw, count: 0 });
    }
  });
  return found.slice(0, 8);
}

function pickCategory(name) {
  const wanted = String(name || "").toLowerCase();
  const button = [...document.querySelectorAll("#cats button[data-c]")].find(
    (item) => String(item.dataset.c || "").toLowerCase() === wanted
  );
  if (button) button.click();
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Showcase() {
  const [mode, setMode] = useState(() =>
    document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"
  );
  const [categories, setCategories] = useState(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setMode(root.getAttribute("data-theme") === "light" ? "light" : "dark");
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/products", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("products"))))
      .then((payload) => {
        if (!alive) return;
        const products = Array.isArray(payload) ? payload : [];
        const live = products.filter((item) => item && !item.hid);
        const counts = new Map();
        live.forEach((item) => {
          const name = cleanCategory(item.c || item.category);
          if (!name) return;
          counts.set(name, (counts.get(name) || 0) + 1);
        });
        let list = [...counts.entries()]
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
          .slice(0, 8);
        if (!list.length) list = readDomCategories();
        setCategories(list);
        setTotal(live.length);
      })
      .catch(() => {
        if (!alive) return;
        setCategories(readDomCategories());
        setTotal(0);
      });
    return () => {
      alive = false;
    };
  }, []);

  const dark = mode === "dark";
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: dark ? "dark" : "light",
          primary: { main: dark ? "#7B8CFF" : "#4F5BFF" },
          secondary: { main: "#FF7657" },
          background: { default: "transparent", paper: dark ? "#0D1019" : "#FFFFFF" },
          text: { primary: dark ? "#F4F6FF" : "#0A0F1E", secondary: dark ? "#98A4BD" : "#58637B" },
        },
        shape: { borderRadius: 20 },
        typography: { fontFamily: "Inter, system-ui, sans-serif" },
        components: {
          MuiButton: {
            styleOverrides: {
              root: { textTransform: "none", fontWeight: 700, borderRadius: 999, letterSpacing: "-.01em" },
            },
          },
          MuiChip: {
            styleOverrides: { root: { fontWeight: 600 } },
          },
          MuiPaper: {
            styleOverrides: { root: { backgroundImage: "none" } },
          },
        },
      }),
    [dark]
  );

  const chipSx = {
    background: "color-mix(in srgb,var(--card) 82%,transparent)",
    border: "1px solid var(--line)",
    color: "var(--mut)",
    height: 30,
    "& .MuiChip-label": { px: 1.3 },
  };

  return (
    <ThemeProvider theme={theme}>
      <Box component="section" className="mui-showcase" aria-labelledby="mui-cat-title">
        <div className="wrap">
          <div className="mui-head">
            <div>
              <span className="tw-eyebrow">Explore the edit</span>
              <Typography
                component="h2"
                id="mui-cat-title"
                sx={{
                  mt: 1.6,
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: { xs: "clamp(2rem,8vw,2.6rem)", md: "clamp(2.2rem,3.6vw,3.2rem)" },
                  fontWeight: 600,
                  letterSpacing: "-.04em",
                  lineHeight: 1.05,
                  color: "var(--ink)",
                }}
              >
                Shop by category
              </Typography>
              <Typography component="p" sx={{ mt: 1, color: "var(--mut)", fontSize: ".95rem", lineHeight: 1.65 }}>
                Find your corner of the store, then jump straight to the right products.
              </Typography>
            </div>
            <Button
              type="button"
              variant="contained"
              disableElevation
              onClick={() => pickCategory("All")}
              sx={{
                background: "var(--ink)",
                color: "var(--bg)",
                px: 2.6,
                py: 1.15,
                boxShadow: "none",
                "&:hover": { background: "var(--acc)", color: "#fff", boxShadow: "none" },
              }}
            >
              Browse all{total ? ` (${total})` : ""}
            </Button>
          </div>

          {!categories ? (
            <div className="mui-cat-grid" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rounded"
                  height={154}
                  sx={{ borderRadius: "24px", bgcolor: "var(--line)", opacity: 0.55 }}
                />
              ))}
            </div>
          ) : (
            <div className="mui-cat-grid">
              {categories.map((category, index) => (
                <Paper
                  key={category.name}
                  component="button"
                  type="button"
                  className="mui-cat-card"
                  style={{ animationDelay: `${index * 45}ms` }}
                  onClick={() => pickCategory(category.name)}
                  aria-label={`Browse ${category.name}`}
                >
                  <span className="mui-cat-icon" aria-hidden="true">
                    {iconFor(category.name)}
                  </span>
                  <span className="mui-cat-name">{category.name}</span>
                  <span className="mui-cat-count">
                    {category.count > 0
                      ? `${category.count} ${category.count === 1 ? "item" : "items"}`
                      : "Explore collection"}
                  </span>
                  <span className="mui-cat-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Paper>
              ))}
            </div>
          )}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            alignItems={{ sm: "center" }}
            justifyContent="space-between"
            sx={{ mt: 3, pt: 2.5, borderTop: "1px solid var(--line)" }}
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip label="Free delivery" size="small" sx={chipSx} />
              <Chip label="5-day delivery" size="small" sx={chipSx} />
              <Chip label="Secure checkout" size="small" sx={chipSx} />
            </Stack>
            <Button
              component="a"
              href="#standard"
              data-scroll="1"
              variant="text"
              sx={{
                color: "var(--ink)",
                fontWeight: 700,
                alignSelf: { xs: "flex-start", sm: "auto" },
                px: 0,
                "&:hover": { background: "transparent", color: "var(--acc)" },
              }}
            >
              Why shop with us ↓
            </Button>
          </Stack>
        </div>
      </Box>
    </ThemeProvider>
  );
}

const rootElement = document.getElementById("mui-showcase");
if (rootElement) {
  createRoot(rootElement).render(<Showcase />);
}
