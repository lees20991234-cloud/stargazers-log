const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
};

const list = document.getElementById("repo-list");
const status = document.getElementById("status");

const numberFormat = new Intl.NumberFormat("en-US");
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderRepo(repo) {
  const item = el("li", "repo");

  const link = el("a", "repo-name");
  link.href = repo.url;
  link.rel = "noopener";
  link.append(el("span", "repo-owner", `${repo.owner} / `), repo.name);

  const meta = el("ul", "repo-meta");

  if (repo.language) {
    const lang = el("li", "lang", repo.language);
    const color = LANGUAGE_COLORS[repo.language];
    if (color) lang.style.setProperty("--lang-color", color);
    meta.append(lang);
  }

  meta.append(
    el("li", "", `${numberFormat.format(repo.stars)} stars`),
    el("li", "", `Starred ${dateFormat.format(new Date(repo.starredAt))}`)
  );

  item.append(link, el("p", "repo-desc", repo.description), meta);
  return item;
}

async function loadRepos() {
  try {
    const response = await fetch("events.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const repos = await response.json();
    repos.sort((a, b) => new Date(b.starredAt) - new Date(a.starredAt));

    if (repos.length === 0) {
      status.textContent = "No starred repositories yet.";
      return;
    }

    list.replaceChildren(...repos.map(renderRepo));
    status.hidden = true;
  } catch (error) {
    status.textContent =
      "Couldn't load events.json. Serve this folder over HTTP (for example, run `python3 -m http.server`) instead of opening index.html directly.";
    status.classList.add("error");
    console.error(error);
  }
}

loadRepos();
