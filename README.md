# Decentralized Freelance Escrow

## 📌 Description
The **Decentralized Freelance Escrow** smart contract ensures secure and transparent transactions between freelancers and clients. Funds are locked in the contract until both parties confirm project completion, preventing scams and ensuring trust.

## 🚀 Vision
To create a trustless freelance payment solution where clients and freelancers can work together securely without depending on centralized platforms.

## ⚙️ Key Features
- **Job Creation:** Clients can create jobs with descriptions and deposit funds.
- **Secure Escrow:** Funds are locked using a state machine (`Active`, `Completed`, `Disputed`, etc.).
- **Payment Release:** Clients can release payment upon job approval.
- **Secure Refund:** Freelancers can voluntarily refund clients; clients cannot unilaterally withdraw funds once a job is active.
- **Arbitration Logic:** Either party can raise a dispute, which is resolved by a trusted arbitrator.
- **Full Transparency:** Agreement terms and transaction states are stored on-chain.

## 🔑 Core Smart Contract Functions
1. `createJob(address freelancer, string description)`  
   Creates a new job and locks funds in the escrow with agreement terms.
2. `releasePayment(uint jobId)`  
   Releases payment to the freelancer when the client confirms completion.
3. `refundClient(uint jobId)`  
   Allows the freelancer to issue a refund to the client.
4. `raiseDispute(uint jobId)`  
   Allows either party to flag a job for arbitration if a conflict arises.
5. `resolveDispute(uint jobId, address winner)`  
   Allows the arbitrator to finalise a dispute and award funds to the designated party.

## 🧭 Future Scope
- Introduce **reputation scoring** for freelancers and clients.
- Build a **frontend UI** using Web3.js or React for easy interaction.
- Implement **Milestone-based payments** for larger projects.