# Transparent Charity & Grant Disbursement Platform
### A Beginner-Friendly Project Overview

---

## 1. What Is This Project?

In traditional charities, when you donate money, it is difficult to know:
- Did the money really reach the person who needed it?
- How much money was taken by middlemen or administration fees?
- Was the money spent on what was promised?

**Our project solves this problem using Blockchain technology.**

It is a transparent donation website where:
1. Donors donate funds directly using digital currency (Ethereum Sepolia Testnet).
2. The money is locked in a **Smart Contract** (a secure computer program that acts like a digital vault).
3. The money is **not** handed out all at once. It is released in smaller portions (**grants**) only after the NGO proves they have finished each stage (**milestone**) of the work.
4. Anyone in the world can see every single rupee/dollar donated and spent on a public ledger.

---

## 2. Real-World Example: How It Works

Imagine an NGO called **"Jal Jeevan Trust"** creates a campaign to build a water borewell in a drought-hit village:

1. **Step 1: Campaign Created**
   - The NGO creates a campaign on the website asking for 10 ETH.
   - They define 3 milestones:
     - Milestone 1: Soil testing & permits (1.5 ETH)
     - Milestone 2: Drilling the borewell (4.5 ETH)
     - Milestone 3: Installing solar water filters & pipes (4.0 ETH)

2. **Step 2: Donors Donate**
   - A donor visits the site, connects their crypto wallet (**MetaMask**), and donates 0.01 ETH.
   - The money goes directly into the Smart Contract vault on the blockchain.
   - The donor gets an official digital receipt with a **Transaction Hash** (a unique tracking ID).

3. **Step 3: Milestone Completed & Grant Requested**
   - The NGO finishes the soil survey (Milestone 1).
   - They submit a **Grant Request** for 1.5 ETH along with the vendor/contractor's wallet address.

4. **Step 4: Admin Verification**
   - The platform Admin checks the proof and clicks **Approve**.
   - The Smart Contract automatically transfers the 1.5 ETH directly to the contractor.

5. **Step 5: Public Transparency**
   - The **Transparency Dashboard** automatically updates:
     $$\text{Remaining Funds} = \text{Total Donations} - \text{Total Disbursed}$$
   - Anyone can click the link and verify the payment on the Ethereum explorer (**Etherscan**).

---

## 3. Team Member Roles (How the Work Was Divided)

### **Member 1: Frontend (User Interface)**
- **What they built:** The website pages that users see and click on.
- **Tools used:** React.js, Vanilla CSS, Ethers.js, MetaMask.
- **Key features:**
  - Clean homepage with animated statistics and cards.
  - Browse and search campaigns by category (Clean Water, Healthcare, Education, etc.).
  - One-click donation popup with live balance check.
  - Donor Dashboard showing personal donation history.

### **Member 2: Smart Contract (The Blockchain Rules)**
- **What they built:** The digital vault code (`CharityDonation.sol`) that runs on the Ethereum Sepolia network.
- **Tools used:** Solidity, Remix IDE, Ethereum Sepolia Testnet.
- **Key rules enforced by code:**
  - No one (not even the NGO or Admin) can steal or withdraw money without a valid approved milestone.
  - Once a transaction happens, it can never be deleted or altered (immutable).
  - Emits verifiable public events for every donation and release.

### **Member 3: Backend & Database (The Brain & Safety Guard)**
- **What they built:** The web server and database connecting the frontend to the blockchain.
- **Tools used:** Node.js, Express.js, MongoDB.
- **Key features:**
  - Secure login and registration for Donors, NGOs, and Admins.
  - **Beneficiary Privacy:** Stores private personal information (like names, contact numbers, and ID proofs) safely off-chain in MongoDB, so private data is not exposed to the public blockchain.
  - Admin Dashboard to review NGOs and approve grants.
  - Public Transparency API that calculates balances in real time.

---

## 4. Key Advantages of This System

| Problem with Traditional Charity | How Our Blockchain Solution Fixes It |
|---|---|
| Donors don't know where the money went | Every transaction has a permanent public receipt on Etherscan |
| NGOs take money upfront and may not finish work | Money is released step-by-step only when milestones are verified |
| High middleman and banking cut | 0% middleman fees; peer-to-contract transfers |
| Risk of fake beneficiary records | Private data verified off-chain; payouts sent directly to crypto addresses |

---

## 5. How to Run and Demonstrate the Project

### Running the Backend:
```bash
cd server
npm run dev
```
- Server runs on: `http://localhost:5000`
- Connected to: `mongodb://127.0.0.1:27017/transparent_charity`

### Running the Frontend:
```bash
cd client
npm run dev
```
- Website opens at: `http://localhost:3000`

---

## 6. Important Links and Project Details

- **Deployed Smart Contract Address (Sepolia):**  
  `0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a`
- **Verify on Etherscan:**  
  [https://sepolia.etherscan.io/address/0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a](https://sepolia.etherscan.io/address/0x9A1744F1b7109f42E802e4D764aaD6B11019AA2a)
- **Source Code Repository:**  
  [https://github.com/pawartanishka/Blockchain-CP](https://github.com/pawartanishka/Blockchain-CP)
