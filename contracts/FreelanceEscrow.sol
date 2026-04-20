// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title FreelanceEscrow
 * @dev Secure escrow platform for freelance work with arbitration and dispute resolution.
 */
contract FreelanceEscrow {
    enum JobStatus { Active, Completed, Disputed, Refunded, Resolved }

    struct Job {
        address client;
        address freelancer;
        uint amount;
        string description;
        JobStatus status;
    }

    address public arbitrator;
    uint public jobCount;
    mapping(uint => Job) public jobs;

    event JobCreated(uint indexed jobId, address client, address freelancer, uint amount, string description);
    event PaymentReleased(uint indexed jobId, address freelancer, uint amount);
    event RefundIssued(uint indexed jobId, address client, uint amount);
    event DisputeRaised(uint indexed jobId, address raisedBy);
    event DisputeResolved(uint indexed jobId, address winner, uint amount);

    modifier onlyArbitrator() {
        require(msg.sender == arbitrator, "Only arbitrator can call this");
        _;
    }

    constructor() {
        arbitrator = msg.sender;
    }

    // Create a new freelance job and lock funds
    function createJob(address _freelancer, string calldata _description) external payable {
        require(msg.value > 0, "Job must have payment attached");
        require(_freelancer != address(0), "Invalid freelancer address");
        
        jobCount++;
        jobs[jobCount] = Job({
            client: msg.sender,
            freelancer: _freelancer,
            amount: msg.value,
            description: _description,
            status: JobStatus.Active
        });

        emit JobCreated(jobCount, msg.sender, _freelancer, msg.value, _description);
    }

    // Client releases payment upon job completion
    function releasePayment(uint _jobId) external {
        Job storage job = jobs[_jobId];
        require(msg.sender == job.client, "Only client can release payment");
        require(job.status == JobStatus.Active, "Job not in active state");

        job.status = JobStatus.Completed;
        
        payable(job.freelancer).transfer(job.amount);
        emit PaymentReleased(_jobId, job.freelancer, job.amount);
    }

    // Refund client - can only be triggered by the freelancer (voluntary) or arbitrator
    function refundClient(uint _jobId) external {
        Job storage job = jobs[_jobId];
        require(msg.sender == job.freelancer, "Only freelancer can issue voluntary refund");
        require(job.status == JobStatus.Active, "Job not in active state");

        job.status = JobStatus.Refunded;
        
        payable(job.client).transfer(job.amount);
        emit RefundIssued(_jobId, job.client, job.amount);
    }

    // Raise a dispute if there is a conflict
    function raiseDispute(uint _jobId) external {
        Job storage job = jobs[_jobId];
        require(msg.sender == job.client || msg.sender == job.freelancer, "Unauthorized");
        require(job.status == JobStatus.Active, "Only active jobs can be disputed");

        job.status = JobStatus.Disputed;
        emit DisputeRaised(_jobId, msg.sender);
    }

    // Arbitrator resolves the dispute
    function resolveDispute(uint _jobId, address _winner) external onlyArbitrator {
        Job storage job = jobs[_jobId];
        require(job.status == JobStatus.Disputed, "Job is not in dispute");
        require(_winner == job.client || _winner == job.freelancer, "Winner must be client or freelancer");

        job.status = JobStatus.Resolved;
        
        payable(_winner).transfer(job.amount);
        emit DisputeResolved(_jobId, _winner, job.amount);
    }

    // View job details
    function getJobDetails(uint _jobId) public view returns (Job memory) {
        return jobs[_jobId];
    }
}

