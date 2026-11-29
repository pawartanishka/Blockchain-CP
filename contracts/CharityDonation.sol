// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CharityDonation
 * @dev Transparent Charity & Milestone Grant Disbursement Smart Contract
 * 
 * Rules enforced on-chain:
 * 1. Anyone can donate ETH to active campaigns.
 * 2. NGOs or Admin can submit Grant Requests for specific beneficiaries.
 * 3. Only the Contract Admin can approve or reject grant requests.
 * 4. Only Approved grants can be disbursed.
 * 5. Re-entrancy protection & strict balance verification to prevent double-spending.
 */
contract CharityDonation {
    // --- STATE VARIABLES ---
    address public immutable admin;
    uint256 public campaignCount;
    uint256 public grantRequestCount;

    enum GrantStatus { Pending, Approved, Rejected, Disbursed }

    struct Campaign {
        uint256 id;
        string title;
        address payable ngoAddress;
        uint256 targetAmount;
        uint256 raisedAmount;
        uint256 balance;       // Unspent funds available for grants
        bool isActive;
    }

    struct GrantRequest {
        uint256 id;
        uint256 campaignId;
        string milestoneDescription;
        address payable beneficiary;
        uint256 amount;
        GrantStatus status;
    }

    struct DonationRecord {
        uint256 campaignId;
        uint256 amount;
        uint256 timestamp;
    }

    // --- MAPPINGS ---
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => GrantRequest) public grantRequests;
    mapping(address => DonationRecord[]) private donorHistory;

    // --- EVENTS (for frontend & explorer audit trails) ---
    event CampaignCreated(uint256 indexed campaignId, string title, address indexed ngoAddress, uint256 targetAmount);
    event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount, uint256 timestamp);
    event GrantRequested(uint256 indexed requestId, uint256 indexed campaignId, address indexed beneficiary, uint256 amount, string description);
    event GrantStatusChanged(uint256 indexed requestId, GrantStatus status);
    event GrantDisbursed(uint256 indexed requestId, uint256 indexed campaignId, address indexed beneficiary, uint256 amount);

    // --- RE-ENTRANCY GUARD ---
    bool private locked;

    // --- MODIFIERS ---
    modifier onlyAdmin() {
        require(msg.sender == admin, "Error: Caller is not the admin");
        _;
    }

    modifier nonReentrant() {
        require(!locked, "Error: Re-entrancy guard triggered");
        locked = true;
        _;
        locked = false;
    }

    modifier campaignExists(uint256 _campaignId) {
        require(_campaignId > 0 && _campaignId <= campaignCount, "Error: Campaign does not exist");
        _;
    }

    // --- CONSTRUCTOR ---
    constructor() {
        admin = msg.sender; // Deployer becomes administrator
    }

    // --- 1. CAMPAIGN MANAGEMENT ---
    function createCampaign(
        string calldata _title,
        address payable _ngoAddress,
        uint256 _targetAmount
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Error: Campaign title is required");
        require(_ngoAddress != address(0), "Error: Invalid NGO address");
        require(_targetAmount > 0, "Error: Target amount must be > 0");

        campaignCount++;
        campaigns[campaignCount] = Campaign({
            id: campaignCount,
            title: _title,
            ngoAddress: _ngoAddress,
            targetAmount: _targetAmount,
            raisedAmount: 0,
            balance: 0,
            isActive: true
        });

        emit CampaignCreated(campaignCount, _title, _ngoAddress, _targetAmount);
        return campaignCount;
    }

    // --- 2. DONATION MANAGEMENT ---
    function donate(uint256 _campaignId) external payable campaignExists(_campaignId) {
        require(msg.value > 0, "Error: Donation amount must be greater than 0");
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.isActive, "Error: Campaign is not active");

        campaign.raisedAmount += msg.value;
        campaign.balance += msg.value;

        donorHistory[msg.sender].push(DonationRecord({
            campaignId: _campaignId,
            amount: msg.value,
            timestamp: block.timestamp
        }));

        emit DonationReceived(_campaignId, msg.sender, msg.value, block.timestamp);
    }

    // --- 3. GRANT REQUEST MANAGEMENT ---
    function submitGrantRequest(
        uint256 _campaignId,
        string calldata _milestoneDescription,
        address payable _beneficiary,
        uint256 _amount
    ) external campaignExists(_campaignId) returns (uint256) {
        Campaign storage campaign = campaigns[_campaignId];
        require(
            msg.sender == admin || msg.sender == campaign.ngoAddress,
            "Error: Only NGO or Admin can submit grant requests"
        );
        require(_beneficiary != address(0), "Error: Invalid beneficiary address");
        require(_amount > 0, "Error: Grant amount must be > 0");
        require(_amount <= campaign.balance, "Error: Requested amount exceeds campaign balance");

        grantRequestCount++;
        grantRequests[grantRequestCount] = GrantRequest({
            id: grantRequestCount,
            campaignId: _campaignId,
            milestoneDescription: _milestoneDescription,
            beneficiary: _beneficiary,
            amount: _amount,
            status: GrantStatus.Pending
        });

        emit GrantRequested(grantRequestCount, _campaignId, _beneficiary, _amount, _milestoneDescription);
        return grantRequestCount;
    }

    // --- 4. GRANT APPROVAL & REJECTION (Admin Only) ---
    function approveGrant(uint256 _requestId) external onlyAdmin {
        require(_requestId > 0 && _requestId <= grantRequestCount, "Error: Request does not exist");
        GrantRequest storage request = grantRequests[_requestId];
        require(request.status == GrantStatus.Pending, "Error: Grant is not in Pending status");

        request.status = GrantStatus.Approved;
        emit GrantStatusChanged(_requestId, GrantStatus.Approved);
    }

    function rejectGrant(uint256 _requestId) external onlyAdmin {
        require(_requestId > 0 && _requestId <= grantRequestCount, "Error: Request does not exist");
        GrantRequest storage request = grantRequests[_requestId];
        require(request.status == GrantStatus.Pending, "Error: Grant is not in Pending status");

        request.status = GrantStatus.Rejected;
        emit GrantStatusChanged(_requestId, GrantStatus.Rejected);
    }

    // --- 5. FUND DISBURSEMENT (Protected Transfer) ---
    function disburseGrant(uint256 _requestId) external nonReentrant {
        require(_requestId > 0 && _requestId <= grantRequestCount, "Error: Request does not exist");
        GrantRequest storage request = grantRequests[_requestId];
        require(request.status == GrantStatus.Approved, "Error: Grant is not approved");

        Campaign storage campaign = campaigns[request.campaignId];
        require(campaign.balance >= request.amount, "Error: Insufficient campaign funds");

        // Update state BEFORE transfer to prevent re-entrancy attacks
        request.status = GrantStatus.Disbursed;
        campaign.balance -= request.amount;

        // Execute safe transfer to the beneficiary
        (bool success, ) = request.beneficiary.call{value: request.amount}("");
        require(success, "Error: Transfer to beneficiary failed");

        emit GrantDisbursed(_requestId, request.campaignId, request.beneficiary, request.amount);
    }

    // --- VIEW / GETTER FUNCTIONS ---
    function getCampaign(uint256 _campaignId) external view campaignExists(_campaignId) returns (
        uint256 id,
        string memory title,
        address ngoAddress,
        uint256 targetAmount,
        uint256 raisedAmount,
        uint256 balance,
        bool isActive
    ) {
        Campaign storage c = campaigns[_campaignId];
        return (c.id, c.title, c.ngoAddress, c.targetAmount, c.raisedAmount, c.balance, c.isActive);
    }

    function getGrantRequest(uint256 _requestId) external view returns (
        uint256 id,
        uint256 campaignId,
        string memory milestoneDescription,
        address beneficiary,
        uint256 amount,
        GrantStatus status
    ) {
        require(_requestId > 0 && _requestId <= grantRequestCount, "Error: Request does not exist");
        GrantRequest storage r = grantRequests[_requestId];
        return (r.id, r.campaignId, r.milestoneDescription, r.beneficiary, r.amount, r.status);
    }

    function getDonationsByDonor(address _donor) external view returns (DonationRecord[] memory) {
        return donorHistory[_donor];
    }
}
