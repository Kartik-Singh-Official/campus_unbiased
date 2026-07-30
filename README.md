<div align="center">

  # 🎓 CampusUnbiased™
  ### *The Definitive Engineering Tier List & Predictor for Indian Colleges*

  [![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-campusunbiased.vercel.app-000000.svg?style=for-the-badge&logo=vercel&logoColor=white)](https://campusunbiased.vercel.app/)
  [![Version](https://img.shields.io/badge/version-6.0.0-rose.svg?style=for-the-badge&logo=appveyor)](https://github.com/Kartik-Singh-Official/campus-unbiased)
  [![React](https://img.shields.io/badge/React-19.2-61DAFB.svg?style=for-the-badge&logo=react)](https://react.dev/)
  [![Vite](https://img.shields.io/badge/Vite-8.1-646CFF.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3-38B2AC.svg?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

  <p align="center">
    <strong>🌐 Web App Live at:</strong> <a href="https://campusunbiased.vercel.app/">https://campusunbiased.vercel.app/</a><br /><br />
    <strong>Strip away marketing fluff, inflated CTC claims, and biased reviews.</strong><br />
    Evaluate Indian engineering institutions using hard, verified NIRF & RTI placement data, 5-axis metric analysis, tuition ROI, and custom algorithm weights.
  </p>

</div>

---

## ⚡ Key Highlights & Architecture

```
                                  ┌───────────────────────────────┐
                                  │   Verified NIRF & RTI Data    │
                                  └───────────────┬───────────────┘
                                                  │
                                                  ▼
┌───────────────────────────────┐  ┌───────────────────────────────┐
│   Placement Score (70% Wt)    │  │   Freedom & Culture (30% Wt)  │
│  • Verified Domestic Median   │  │  • Attendance Policies        │
│  • Tech Skew Corrections      │  │  • Hostel & Campus Restrictions│
└───────────────┬───────────────┘  └───────────────┬───────────────┘
                │                                  │
                └─────────────────┬────────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │    CampusUnbiased Matrix  │
                    │   Tier System (S to D)    │
                    └───────────────────────────┘
```

---

## ✨ Features Breakdown

| Feature | Description | Highlight |
| :--- | :--- | :--- |
| **🏆 Dynamic Tier Engine** | Algorithmic tier assignment (System S-Rank to D-Rank) based on customizable Placement vs. Freedom weights. | Live slider control |
| **🔮 "My Chances" Predictor** | Input JEE Main CRL rank & 12th Board PCM % to generate real-time admission probability badges. | Exam route aware |
| **⚔️ Side-by-Side Comparison** | Compare up to 10 colleges simultaneously across ROI, cutoffs, tuition fees, and campus vibes. | Instant removal & sync |
| **📊 5-Axis Metric Dashboard** | Visual breakdown covering *Placement Power*, *Campus Freedom*, *ROI Value*, *Brand Equity*, and *Infrastructure*. | 10-point scale |
| **📈 Salary Velocity Matrix** | Multi-tiered bar chart displaying Median, Average, Top 25%, and Highest domestic packages. | Recharts integration |
| **📉 Historical Cutoffs** | Track rank cutoff trends over multiple counselling years. | Line trend charts |
| **🛡️ Data Verification Notes** | Highlights gimmick-corrected CTC numbers (separating domestic BTech median from international/CSE off-campus spikes). | Unfiltered RTI transparency |

---

## 📐 Mathematical Scoring Model

The overall score $S_{col}$ for an institution is calculated dynamically using user-selected weighting coefficients:

$$\text{Overall Score} = \left(\text{Placement Score} \times \frac{100 - W_F}{100}\right) + \left(\text{Freedom Score} \times \frac{W_F}{100}\right)$$

Where $W_F$ is the user-adjusted **Freedom Weight** (default: `30%`).

### 1. Placement Score Scale ($P$)
Based strictly on verified BTech domestic median package (LPA):

| Median Package (LPA) | Score ($P$) | Placement Tier Rating |
| :--- | :---: | :--- |
| $\ge 20.0\text{ LPA}$ | `10.0` | Benchmark Pinnacle |
| $16.0 - 19.9\text{ LPA}$ | `9.5` | Elite Tier 1 |
| $14.0 - 15.9\text{ LPA}$ | `9.0` | High Tier 1 |
| $12.0 - 13.9\text{ LPA}$ | `8.5` | Tier 1.5 Benchmark |
| $10.0 - 11.9\text{ LPA}$ | `8.0` | High Tier 2 |
| $8.0 - 8.9\text{ LPA}$ | `7.0` | Standard Tier 2 |
| $6.0 - 6.9\text{ LPA}$ | `6.0` | Tier 2.5 / High Tier 3 |
| $< 6.0\text{ LPA}$ | `5.0 - 5.5` | Tier 3 Base |

### 2. Freedom & Culture Score Scale ($F$)
- **`10.0`**: Zero mandatory attendance policy, no curfews, total campus autonomy (e.g. BITS Pilani).
- **`8.0 - 9.0`**: Liberal campus culture, 24/7 labs, flexible attendance (e.g. IITs, DA-IICT).
- **`6.0 - 7.5`**: Standard university regulations with moderate curfew rules.
- **`4.0 - 5.0`**: Strict 85% attendance, rigid dress code, school-like discipline.

---

## 🛠️ Technology Stack

```
Frontend    ├── React 19.2 (Hooks, Context, Dynamic URL State)
            └── Vite 8.1 (Custom Rollup Vendor Chunking)
Styling     ├── Tailwind CSS v4.3 (Custom Cyberpunk Theme Design System)
            └── Framer Motion 12.4 (Spring Animations & Modal Transitions)
Data Vis    └── Recharts 3.9 (Bar Charts, Line Charts, Tooltips)
Icons       └── Lucide React 1.22
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0 or higher recommended)
- npm or yarn / pnpm

### Installation Steps

1. **Clone repository:**
   ```bash
   git clone https://github.com/Kartik-Singh-Official/campus-unbiased.git
   cd campus-unbiased
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Launch dev server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Build production bundle:**
   ```bash
   npm run build
   ```

---

## 📝 Disclaimer & Data Verification

> [!NOTE]
> All statistics regarding median packages, base tuition fees, and historical rank cutoffs are aggregated from official **NIRF reports**, **RTI applications**, and audited placement registries. While rigorously audited, annual counselling cutoffs and tuition structures are subject to institutional changes.

---

<div align="center">
  <sub>Built with precision by <strong>Kartik Singh</strong>. CampusUnbiased™ is an independent open-source initiative.</sub>
</div>

