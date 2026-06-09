# Never Late For Coffee ☕⏱️

**Never Late For Coffee** is a premium, precision-driven specialty coffee shop web page. It is built to bridge the gap between artisanal coffee culture and fast-paced schedules, ensuring users never have to choose between a masterfully crafted brew and their next appointment.

---

## ✨ Key Features

### 1. Interactive Pick-up Cart & Precision Scheduler
*   **Dynamic Parallel Brewing Calculator**: Baristas prepare drinks in parallel. The cart calculates real-time preparation delays (taking the maximum single drink prep time + a 15-second queue buffer for each additional item).
*   **Flexible Pick-up Mode**: Order for immediate pickup (ASAP) or schedule a precise time.
*   **Time-Constraint Safeguards**: Validates custom schedules to prevent users from placing orders that cannot physically be brewed in time.
*   **Live Barista Countdown**: A real-time countdown progress indicator highlighting barista preparation steps (*Grinding beans -> Pulling shots -> Capping cup -> Ready!*).
*   **Local Persistence**: Active orders are saved in `localStorage` to survive page reloads.

### 2. "Will You Be Late?" Appointment Calculator
*   Analyzes the preparation time of your chosen drink plus a 5-minute walking buffer against your next meeting time.
*   Outputs a dynamic, color-coded verdict:
    *   🟢 **Safe** (Perfect timing, plenty of time to spare)
    *   🟡 **Amber Warning** (Cutting it close, speed up)
    *   🔴 **Danger** (Skip it or switch to a faster beverage like Nitro Cold Brew)

### 3. High-End Design & Interactions
*   **Aesthetics**: Sleek dark and cream color palette, custom glassmorphism effects, and micro-animations.
*   **Smooth Animations**: Fade-in transitions and pulsing notification badges.
*   **Menu Filtering**: Live category filtering (Classic Coffee, Specialty Brews, Pastries) without page reloads.

---

## 🛠️ Technology Stack
*   **Core**: HTML5 (Semantic Structure)
*   **Styling**: Vanilla CSS3 (Custom Grid layouts, CSS Variables, and Webfonts)
*   **Interactivity**: ES6+ JavaScript (DOM manipulation, LocalStorage, Timer Intervals)
*   **SEO Optimization**: Pre-configured meta descriptions, keywords, responsive design, and viewport scaling.

---

## 🚀 Getting Started

To run this project locally:
1. Clone the repository:
   ```bash
   git clone https://github.com/pawandeuba/never_late_for_coffee.git
   ```
2. Navigate into the directory and open `index.html` in your favorite browser.
