import express from "express";
import cors from "cors";
import "dotenv/config";
import { brands } from "./data/brands.js";

const app = express();
const PORT = process.env.PORT ;

app.use(cors());
app.use(express.json());

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

app.get("/", (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const category = String(req.query.category ?? "").trim();
    const country = String(req.query.country ?? "").trim();

    let list = [...brands];

    if (search) {
        const q = search.toLowerCase();
        list = list.filter(
            (b) =>
                b.name.toLowerCase().includes(q) ||
                b.country.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q)
        );
    }

    if (category) {
        const cat = category.toLowerCase();
        list = list.filter((b) => b.category.toLowerCase() === cat);
    }

    if (country) {
        const ctry = country.toLowerCase();
        list = list.filter((b) => b.country.toLowerCase() === ctry);
    }

    const categories = [...new Set(brands.map((b) => b.category))].sort();
    const countries = [...new Set(brands.map((b) => b.country))].sort();

    const categoryOptions = categories
        .map(
            (c) =>
                `<option value="${escapeHTML(c)}"${c.toLowerCase() === category.toLowerCase() ? " selected" : ""}>${escapeHTML(c)}</option>`
        )
        .join("");

    const countryOptions = countries
        .map(
            (c) =>
                `<option value="${escapeHTML(c)}"${c.toLowerCase() === country.toLowerCase() ? " selected" : ""}>${escapeHTML(c)}</option>`
        )
        .join("");

    const rows = list
        .map((b) => {
            const safeUrl = /^https?:\/\//i.test(b.website) ? escapeHTML(b.website) : "#";
            return `
            <tr>
                <td>${escapeHTML(b.id)}</td>
                <td><strong>${escapeHTML(b.name)}</strong></td>
                <td><span class="badge">${escapeHTML(b.category)}</span></td>
                <td>${escapeHTML(b.country)}</td>
                <td><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHTML(b.website)}</a></td>
            </tr>`;
        })
        .join("");

    res.type("html").send(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Makeup Brands API</title>
    <style>
        * { box-sizing: border-box; }
        body {
            font-family: system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 2rem;
            background: #fdf6f8;
            color: #2d1f26;
        }
        .container { max-width: 1100px; margin: 0 auto; }
        h1 { margin: 0 0 0.25rem; color: #9d174d; }
        .subtitle { margin: 0 0 1.5rem; color: #6b4e5c; }
        form {
            display: flex;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
        }
        input, select, button, .reset {
            padding: 0.6rem 0.9rem;
            border: 1px solid #e5c6d2;
            border-radius: 8px;
            font-size: 0.95rem;
            background: #fff;
        }
        input { flex: 1; min-width: 200px; }
        button {
            background: #be185d;
            color: #fff;
            border-color: #be185d;
            cursor: pointer;
        }
        button:hover { background: #9d174d; }
        .reset {
            text-decoration: none;
            color: #6b4e5c;
            display: inline-flex;
            align-items: center;
        }
        .count { margin-bottom: 0.75rem; font-size: 0.9rem; color: #6b4e5c; }
        table {
            width: 100%;
            border-collapse: collapse;
            background: #fff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(157, 23, 77, 0.08);
        }
        th, td {
            padding: 0.75rem 1rem;
            text-align: left;
            border-bottom: 1px solid #f4e4eb;
        }
        th { background: #fce7f3; color: #831843; font-weight: 600; }
        tr:last-child td { border-bottom: none; }
        .badge {
            display: inline-block;
            padding: 0.2rem 0.55rem;
            border-radius: 999px;
            background: #fdf2f8;
            color: #9d174d;
            font-size: 0.82rem;
            font-weight: 500;
        }
        a { color: #be185d; }
        .empty { text-align: center; padding: 2rem; color: #6b4e5c; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Makeup Brands API</h1>
        <p class="subtitle">Browse and filter ${brands.length} top makeup brands.</p>
        <form method="GET" action="/">
            <input type="text" name="search" placeholder="Search brand, category, or country..." value="${escapeHTML(search)}" />
            <select name="category">
                <option value="">All categories</option>
                ${categoryOptions}
            </select>
            <select name="country">
                <option value="">All countries</option>
                ${countryOptions}
            </select>
            <button type="submit">Filter</button>
            <a class="reset" href="/">Reset</a>
        </form>
        <p class="count">Showing <strong>${list.length}</strong> of ${brands.length} brands</p>
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Country</th>
                    <th>Website</th>
                </tr>
            </thead>
            <tbody>
                ${rows || '<tr><td colspan="5" class="empty">No brands match your filters.</td></tr>'}
            </tbody>
        </table>
    </div>
</body>
</html>`);
});

app.get("/api/brands", (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const category = String(req.query.category ?? "").trim();
    const country = String(req.query.country ?? "").trim();

    let list = [...brands];

    if (search) {
        const q = search.toLowerCase();
        list = list.filter(
            (b) =>
                b.name.toLowerCase().includes(q) ||
                b.country.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q)
        );
    }

    if (category) {
        const cat = category.toLowerCase();
        list = list.filter((b) => b.category.toLowerCase() === cat);
    }

    if (country) {
        const ctry = country.toLowerCase();
        list = list.filter((b) => b.country.toLowerCase() === ctry);
    }

    res.json({
        total: list.length,
        brands: list,
    });
});

app.get("/api/brands-list", (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const category = String(req.query.category ?? "").trim();
    const country = String(req.query.country ?? "").trim();

    let list = [...brands];

    if (search) {
        const q = search.toLowerCase();
        list = list.filter(
            (b) =>
                b.name.toLowerCase().includes(q) ||
                b.country.toLowerCase().includes(q) ||
                b.category.toLowerCase().includes(q)
        );
    }

    if (category) {
        const cat = category.toLowerCase();
        list = list.filter((b) => b.category.toLowerCase() === cat);
    }

    if (country) {
        const ctry = country.toLowerCase();
        list = list.filter((b) => b.country.toLowerCase() === ctry);
    }

    const names = list.map((b) => b.name).sort((a, b) => a.localeCompare(b));

    res.json({
        total: names.length,
        brands: names,
    });
});

app.get("/api/brands/:id", (req, res) => {
    const rawId = req.params.id;
    if (!/^\d+$/.test(rawId)) {
        return res.status(400).json({ error: "Invalid brand ID" });
    }

    const id = Number(rawId);
    const brand = brands.find((b) => b.id === id);

    if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
    }

    res.json(brand);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Tableau des Marques http://localhost:${PORT}`);

});

