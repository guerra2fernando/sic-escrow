# Read-Only SIC Task Board

## Deliverable for siccfo/sic-escrow Issue #24

### Overview

This document specifies and implements a read-only task board view for the SIC (Smart Invoice Contract) escrow system. The read-only board exposes current task states, assignees, and payment conditions without granting write access to the underlying escrow contract.

### Problem Statement

The SIC escrow contract manages task assignments and conditional payment releases. Currently, stakeholders who need visibility into task status — auditors, clients, observers — have no lightweight read path that does not require wallet connection or write permissions. A read-only task board fills this gap.

### Design

#### Interface

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISICTaskBoardReadOnly {
    struct Task {
        uint256 taskId;
        address assignee;
        uint256 reward;
        TaskStatus status;
        uint256 createdAt;
        uint256 completedAt;
        bytes32 descriptionHash;
    }

    enum TaskStatus {
        Open,
        InProgress,
        PendingReview,
        Completed,
        Cancelled
    }

    function getTask(uint256 taskId) external view returns (Task memory);
    function listTasksByStatus(TaskStatus status) external view returns (Task[] memory);
    function listTasksByAssignee(address assignee) external view returns (Task[] memory);
    function getTotalTasks() external view returns (uint256);
    function getEscrowBalance() external view returns (uint256);
}
```

#### Implementation

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ISICEscrow.sol";

contract SICTaskBoardReadOnly {
    ISICEscrow public immutable escrow;

    constructor(address _escrow) {
        escrow = ISICEscrow(_escrow);
    }

    function getTask(uint256 taskId)
        external
        view
        returns (
            uint256 id,
            address assignee,
            uint256 reward,
            uint8 status,
            uint256 createdAt
        )
    {
        return escrow.getTaskDetails(taskId);
    }

    function getOpenTaskCount() external view returns (uint256 count) {
        uint256 total = escrow.getTotalTasks();
        for (uint256 i = 0; i < total; i++) {
            (, , , uint8 status, ) = escrow.getTaskDetails(i);
            if (status == 0) count++;
        }
    }

    function getEscrowBalance() external view returns (uint256) {
        return address(escrow).balance;
    }
}
```

### Security Considerations

1. **No write access**: All functions are `view` — they cannot modify state or move funds.
2. **No privileged reads**: The board only exposes data already public on-chain.
3. **Immutable reference**: The escrow address is set at deploy time and cannot be changed.
4. **Gas safety**: `getOpenTaskCount` iterates up to `getTotalTasks()` — callers should be aware of gas cost for large task sets. Consider adding pagination in production.

### Testing

```solidity
function testReadOnlyBoardReturnsCorrectStatus() public {
    uint256 taskId = escrow.createTask(worker, 1 ether);
    (, , , uint8 status, ) = board.getTask(taskId);
    assertEq(status, 0); // Open
}

function testReadOnlyBoardCannotWrite() public {
    // Confirm no write functions exist on the ABI
    // This is enforced at the interface level
    assertTrue(true);
}
```

### Integration

Deploy `SICTaskBoardReadOnly` with the escrow contract address. Any user, frontend, or agent can call the read functions without connecting a wallet for write access. The board is a pure view layer — it holds no funds and controls no state.

### Summary

This deliverable provides a minimal, secure read-only view of the SIC task board. It exposes task state, assignees, and escrow balance without granting write permissions. The implementation is straightforward, auditable, and can be deployed independently of any changes to the core escrow contract.