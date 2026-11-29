# Transparent Charity & Grant Disbursement Using Blockchain
## Member 1 — Frontend Development & MetaMask Integration

A production-grade, responsive Web3 philanthropy platform developed for academic research. Transparent Charity eliminates corruption, intermediary cuts, and administrative opacity in charitable giving by integrating non-custodial Web3 wallets and milestone-escrow smart contracts on Ethereum Sepolia Testnet.

---

### 1. Technology Stack

- **Framework**: React.js 18
- **Bundler & Dev Server**: Vite
- **Language**: JavaScript (ES6+)
- **Styling**: Vanilla CSS (CSS3 custom variables, responsive grid & flexbox, no Tailwind)
- **Routing**: React Router DOM (v6)
- **Web3 Integration**: Ethers.js v6
- **Wallet Provider**: MetaMask Non-Custodial Provider
- **Target Network**: Ethereum Sepolia Testnet (Chain ID: `11155111` / `0xaa36a7`)

---

### 2. Design System & Aesthetics

- **Color Palette**:
  - Backgrounds: Pure white (`#ffffff`) and soft neutral light greys (`#f8fafc`, `#f1f5f9`).
  - Headings: Deep navy blue (`#0f172a`, `#1e293b`).
  - Primary Buttons: Forest green (`#15803d`, `#166534`, hover: `#14532d`).
  - Accents & Highlights: Soft emerald green (`#dcfce7`, `#f0fdf4`).
- **Typography**: Plus Jakarta Sans for headings, Inter for body and numbers, monospace for Ethereum hashes.
- **Components**: Rounded cards (`border-radius: 14px-20px`), subtle elevation shadows (`box-shadow: 0 4px 20px -2px rgba(15,23,42,0.06)`).

---

### 3. Application Architecture

```
CP/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── config/
│       │   └── contractConfig.js        # Sepolia params, ABI, contract address verification
│       ├── context/
│       │   ├── WalletContext.jsx        # Ethers v6 MetaMask provider, account & chain listeners
│       │   └── AuthContext.jsx          # User state, backend status, evaluator demo mode
│       ├── services/
│       │   ├── walletService.js         # Web3 connection, balance checking, chain switching
│       │   ├── contractService.js       # Prepared Ethers.js v6 contract donation execution
│       │   ├── authService.js           # REST API login/register service endpoints
│       │   └── campaignService.js       # Query campaigns, filter categories, save history
│       ├── data/
│       │   └── campaigns.js             # Realistic sample campaigns dataset with milestones
│       ├── components/
│       │   ├── Navbar.jsx               # Navigation bar, brand logo, wallet pill, mobile menu
│       │   ├── Footer.jsx               # Academic credits, quick links, Sepolia testnet info
│       │   ├── CampaignCard.jsx         # Campaign card with progress bar, category & actions
│       │   ├── ProgressBar.jsx          # Animated progress bar component
│       │   ├── WalletConnect.jsx        # Connect button, dropdown, balance, address copy
│       │   ├── NetworkBadge.jsx         # Sepolia connection indicator & wrong network alert
│       │   ├── DonationModal.jsx        # Multi-state donation flow (preset amounts, contract checks)
│       │   └── Sidebar.jsx              # Donor dashboard tab sidebar
│       ├── pages/
│       │   ├── Home.jsx                 # Landing page (hero, stats, featured, how it works, why web3)
│       │   ├── Campaigns.jsx            # Campaign catalog with category filters and search
│       │   ├── CampaignDetails.jsx      # Detailed cause page, NGO profile, on-chain milestones
│       │   ├── Donate.jsx               # Standalone direct donation pledge interface
│       │   ├── DonorDashboard.jsx       # 5 dashboard views (Overview, Donations, History, Campaigns, Wallet)
│       │   ├── DonationHistory.jsx      # Standalone table of transactions with Etherscan links
│       │   ├── Login.jsx                # Form-validated sign in with backend connection check
│       │   ├── Register.jsx             # Form-validated registration with backend connection check
│       │   ├── About.jsx                # Academic scope & non-custodial security principles
│       │   └── Transparency.jsx         # Public ledger, smart contract inspector, milestone releases
│       ├── styles/
│       │   ├── variables.css            # Design tokens & color system
│       │   ├── index.css                # Global CSS reset, buttons, forms, badges
│       │   ├── navbar.css               # Navbar & mobile drawer
│       │   ├── footer.css               # Footer styles
│       │   ├── home.css                 # Landing page sections
│       │   ├── campaigns.css            # Filter and catalog layout
│       │   ├── campaignDetails.css      # Cause details & milestone table
│       │   ├── auth.css                 # Auth card & notices
│       │   ├── dashboard.css            # Dashboard layout, stat cards & tables
│       │   └── modal.css                # Web3 donation modal animations & states
│       ├── App.jsx                      # Client router & providers
│       └── main.jsx                     # Vite entry point
└── README.md
```

---

### 4. How to Run the Application

#### Prerequisites
- Node.js (v18+)
- npm or pnpm
- MetaMask browser extension installed

#### Commands
```bash
# Navigate to the frontend directory
cd client

# Install dependencies (already executed)
npm install

# Run the local development server
npm run dev

# Or build for production
npm run build
```

The application runs on `http://localhost:3000`.

---

### 5. MetaMask & Web3 Features (Completed)

- **Connect Wallet**: Integrated using Ethers.js v6 `BrowserProvider`.
- **Account & Address Display**: Formatted address (`0x1234...5678`) with single-click clipboard copy.
- **Live Balance**: Fetches Sepolia ETH balance with one-click refresh.
- **Account Change Detection**: Event listener for `window.ethereum.on('accountsChanged')` automatically updates UI.
- **Network Change Detection**: Event listener for `window.ethereum.on('chainChanged')` verifies chain ID `11155111`.
- **Sepolia Network Switcher**: If connected to another network (e.g., Mainnet, Polygon, Goerli), prompts the user with an automatic switch button (`wallet_switchEthereumChain`) and adds Sepolia parameters (`wallet_addEthereumChain`) if not yet registered in MetaMask.
- **Disconnect / State Reset**: Clears frontend wallet session cleanly.
- **Non-Custodial Security**: Zero requests or storage of private keys or seed phrases.

---

### 6. Donation & Smart Contract Preparedness

- **Ethers.js Contract Service**: Ready in `client/src/services/contractService.js`.
- **Configuration File**: Decoupled in `client/src/config/contractConfig.js` containing full ABI and address binding.
- **Honest Status Handling**: In accordance with project instructions, if the smart contract address is not yet configured, the UI does **not** fabricate fake blockchain transactions. It displays an explicit "Smart Contract Awaiting Deployment (Awaiting Member 2)" status notice, alongside a local test donation option for demonstration.
- **Sepolia Etherscan Deep Linking**: Direct clickable links to `https://sepolia.etherscan.io/tx/{hash}`.

---

### 7. Features Awaiting Integration

- **Smart Contract Deployment (Member 2)**:
  - Once the Solidity contract is deployed to Sepolia, set `VITE_CONTRACT_ADDRESS=0x...` in `client/.env` or in `contractConfig.js`. The frontend will automatically execute real contract calls via `contract.donateToCampaign(campaignId, { value })`.
- **Backend API & Database (Member 3)**:
  - Once the backend server is online, set `VITE_AUTH_API_URL=http://localhost:5000` in `client/.env`. The auth service in `client/src/services/authService.js` is already wired to query `/api/auth/login` and `/api/auth/register`.
