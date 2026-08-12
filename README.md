# SK Enterprises — Official Website

> **Quality · Trust · Growth**
> Premium Garment Accessories Manufacturer & Trader — New Delhi, India

---

## 🌐 Live Website
> *(Link will be added after GitHub Pages deployment)*

---

## 🏢 About SK Enterprises

SK Enterprises is a New Delhi–based garment accessories company specialising in:
- **Shoulder Pads** (Manufacturing)
- **Coat Hangers** (Trading)
- **Bra Cups** (Trading)
- Chest Pieces · Coat Accessories

📍 B-106, 1st Floor, DSIDC Bawana, Bhorgarh Industrial Area, New Delhi – 110040
📧 theskenterprises9@gmail.com
📞 +91 98911 01357

---

## 📁 Project Structure

```
projexct1/
├── index.html              # Main landing page
├── style.css               # Main site styles
├── script.js               # Scroll animations & interactions
├── .gitignore              # Git ignore rules
├── animation/              # Animation assets and support files
├── backend/                # Node.js API server
│   ├── server.js           # Express API server
│   ├── package.json        # Server dependencies
│   ├── .env.example        # Environment configuration template
│   └── data/               # Local JSON storage
│       ├── enquiries.json  # Customer enquiries
│       └── feedback.json   # Customer feedback
├── images/                 # Media assets
│   ├── LOGO/               # Branding and logo assets
│   └── products/           # Product gallery images
│       ├── bracups/
│       ├── chest piece/
│       ├── hangers/
│       └── shoulderpad/
├── admin/                  # Admin dashboard files
│   ├── admin.html          # Admin page prototype
│   ├── admin.css           # Admin page styles
│   └── admin.js            # Admin page interactions
└── docs/                   # Documentation and AI workflow files
    ├── AI_RULES.md         # AI workflow rules and quality guidance
    ├── d journal           # Detailed work journal and git status log
    └── d journal simple    # Human-friendly summary of work done
```

### 📂 Useful Files
- `docs/AI_RULES.md` — AI work rules, quality checks, and journaling requirements.
- `docs/d journal` — detailed activity log with timestamps, git status, and findings.
- `docs/d journal simple` — concise, human-friendly summary of recent work.
- `backend/.env.example` — copy to `backend/.env` and fill in email/admin values.

---

## 🚀 Running Locally

### Frontend (Static Site)
```bash
# Option 1 — Python (no install needed)
python -m http.server 8080

# Option 2 — VS Code Live Server extension
# Right-click index.html → Open with Live Server
```
Then open: **http://localhost:8080**

### Backend (API Server)
```bash
cd backend
npm install
copy .env.example .env      # Windows: fill in your email credentials
node server.js
```
Backend runs on: **http://localhost:3001**

The enquiry form sends requests directly to `SUPPORT_EMAIL`; visitors never need
to open their own email app. In `backend/.env`, set `EMAIL_USER` and its Gmail
App Password, then set `SUPPORT_EMAIL` to the monitored support inbox. Visit
`http://localhost:3001/api/health` after starting the backend and confirm that
`email.configured` is `true` and `email.status` becomes `ready`.

---

## 🌍 Deployment

### Frontend → GitHub Pages
1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Source: **Deploy from branch → main → / (root)**
4. Your site will be live at: `https://yourusername.github.io/projexct1`

### Backend → Render (Free)
1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect this repo → set root to `backend/`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables from `.env.example`

---

## ✨ Features

- 🎬 **Scroll-driven suit disassembly animation** — coat separates into shoulder pads, hanger, bra cups
- 📦 **Product catalogue** with tab switcher (Shoulder Pads / Hangers / Bra Cups)
- 📬 **Contact & Enquiry form** with backend API integration
- 💬 **Customer feedback** storage and approval workflow
- 🛠️ **Backend admin APIs** for enquiries, feedback, and review approval
- 📂 **Asset organization** with separate image and animation directories
- 🧠 **AI workflow guidance** included via `AI_RULES.md`
- 📝 **Project journaling** in `d journal` and `d journal simple`
- 📱 **Fully responsive** — mobile, tablet, desktop
- ⚡ **Zero dependencies** on frontend — pure HTML/CSS/JS
- 🎨 **Dark luxury aesthetic** — Gold (#c9a84c) on near-black

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, Vanilla CSS, Vanilla JS |
| Animations | CSS transforms + Intersection Observer + Scroll API |
| Backend | Node.js + Express |
| Email | Nodemailer (SMTP) |
| Data Storage | JSON files (upgradeable to MongoDB) |
| Hosting (Frontend) | GitHub Pages |
| Hosting (Backend) | Render / Railway |

---

## 📞 Contact

| Name | Role | Phone |
|---|---|---|
| Hariom Singh | CEO | +91 98911 01357 |
| Shubham Kumar | Partner | +91 92116 86134 |
| Kartar Singh | Partner | +91 63979 83088 |

---

*© 2024 SK Enterprises. All rights reserved.*
