## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/NirbhayArya/backend.git
cd backend
```

---

### 2. Install Dependencies

```bash
uv sync
```

This will create a virtual environment and install all dependencies defined in `pyproject.toml`.

---

### 3. Configure Environment Variables

Create a `.env` file in the project root.

Add all the env variables difined in `.env-example`.

---

### 4. Run the Development Server

```bash
uv run uvicorn main:app --reload
```

If you have defined a script in your `pyproject.toml`, you can also use:

```bash
uv run start
```

---

## 📦 Requirements

- Python 3.11+
- uv

Install **uv** if you don't already have it:

```bash
pip install uv
```

or

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```
