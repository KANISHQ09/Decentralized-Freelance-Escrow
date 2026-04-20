const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("FreelanceEscrow", function () {
  let FreelanceEscrow;
  let escrow;
  let arbitrator;
  let client;
  let freelancer;
  let otherAccount;

  beforeEach(async function () {
    [arbitrator, client, freelancer, otherAccount] = await ethers.getSigners();
    FreelanceEscrow = await ethers.getContractFactory("FreelanceEscrow");
    escrow = await FreelanceEscrow.deploy();
    await escrow.deployed();
  });

  describe("Job Creation", function () {
    it("Should create a job and lock funds", async function () {
      const amount = ethers.utils.parseEther("1.0");
      const description = "Test Job";

      await expect(escrow.connect(client).createJob(freelancer.address, description, { value: amount }))
        .to.emit(escrow, "JobCreated")
        .withArgs(1, client.address, freelancer.address, amount, description);

      const job = await escrow.getJobDetails(1);
      expect(job.client).to.equal(client.address);
      expect(job.freelancer).to.equal(freelancer.address);
      expect(job.amount).to.equal(amount);
      expect(job.status).to.equal(0); // JobStatus.Active
    });

    it("Should fail if amount is 0", async function () {
      await expect(escrow.connect(client).createJob(freelancer.address, "Test", { value: 0 }))
        .to.be.revertedWith("Job must have payment attached");
    });
  });

  describe("Payment Release", function () {
    beforeEach(async function () {
      await escrow.connect(client).createJob(freelancer.address, "Test", { value: ethers.utils.parseEther("1.0") });
    });

    it("Should allow client to release payment", async function () {
      const initialBalance = await freelancer.getBalance();
      await escrow.connect(client).releasePayment(1);
      
      const finalBalance = await freelancer.getBalance();
      expect(finalBalance.sub(initialBalance)).to.equal(ethers.utils.parseEther("1.0"));
      
      const job = await escrow.getJobDetails(1);
      expect(job.status).to.equal(1); // JobStatus.Completed
    });

    it("Should fail if unauthorized account releases payment", async function () {
      await expect(escrow.connect(otherAccount).releasePayment(1))
        .to.be.revertedWith("Only client can release payment");
    });
  });

  describe("Refunds", function () {
    beforeEach(async function () {
      await escrow.connect(client).createJob(freelancer.address, "Test", { value: ethers.utils.parseEther("1.0") });
    });

    it("Should allow freelancer to issue a refund", async function () {
      const initialBalance = await client.getBalance();
      await escrow.connect(freelancer).refundClient(1);
      
      const finalBalance = await client.getBalance();
      // Use closeTo because of gas costs if we were testing the caller, but here we test the recipient
      expect(finalBalance.gt(initialBalance)).to.be.true; 
      
      const job = await escrow.getJobDetails(1);
      expect(job.status).to.equal(3); // JobStatus.Refunded
    });

    it("Should NOT allow client to refund themselves", async function () {
      await expect(escrow.connect(client).refundClient(1))
        .to.be.revertedWith("Only freelancer can issue voluntary refund");
    });
  });

  describe("Disputes & Arbitration", function () {
    beforeEach(async function () {
      await escrow.connect(client).createJob(freelancer.address, "Test", { value: ethers.utils.parseEther("1.0") });
    });

    it("Should allow raising a dispute", async function () {
      await expect(escrow.connect(client).raiseDispute(1))
        .to.emit(escrow, "DisputeRaised")
        .withArgs(1, client.address);

      const job = await escrow.getJobDetails(1);
      expect(job.status).to.equal(2); // JobStatus.Disputed
    });

    it("Should allow arbitrator to resolve a dispute for the freelancer", async function () {
      await escrow.connect(client).raiseDispute(1);
      
      const initialBalance = await freelancer.getBalance();
      await escrow.connect(arbitrator).resolveDispute(1, freelancer.address);
      
      const finalBalance = await freelancer.getBalance();
      expect(finalBalance.sub(initialBalance)).to.equal(ethers.utils.parseEther("1.0"));
      
      const job = await escrow.getJobDetails(1);
      expect(job.status).to.equal(4); // JobStatus.Resolved
    });

    it("Should NOT allow non-arbitrator to resolve a dispute", async function () {
      await escrow.connect(client).raiseDispute(1);
      await expect(escrow.connect(otherAccount).resolveDispute(1, freelancer.address))
        .to.be.revertedWith("Only arbitrator can call this");
    });
  });
});
