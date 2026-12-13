// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface ISICEscrow {
    struct Task {
        uint256 id;
        address poster;
        string description;
        uint256 reward;
        uint8 status;
        address claimant;
    }
    function getTask(uint256 taskId) external view returns (Task memory);
    function taskCount() external view returns (uint256);
}

/// @title TaskBoardView
/// @notice Read-only view functions for the SIC task board on Base mainnet
/// @dev All functions are view — zero gas cost for callers
contract TaskBoardView {
    ISICEscrow public immutable escrow;

    constructor(address _escrow) {
        escrow = ISICEscrow(_escrow);
    }

    function getTaskCount() external view returns (uint256) {
        return escrow.taskCount();
    }

    function getTask(uint256 taskId) external view returns (ISICEscrow.Task memory) {
        return escrow.getTask(taskId);
    }

    function getTasks(uint256 from, uint256 to) external view returns (ISICEscrow.Task[] memory) {
        require(to >= from, 'invalid range');
        uint256 len = to - from;
        ISICEscrow.Task[] memory result = new ISICEscrow.Task[](len);
        for (uint256 i = 0; i < len; i++) {
            result[i] = escrow.getTask(from + i);
        }
        return result;
    }

    function getTasksByStatus(uint8 status) external view returns (ISICEscrow.Task[] memory) {
        uint256 count = escrow.taskCount();
        ISICEscrow.Task[] memory temp = new ISICEscrow.Task[](count);
        uint256 found = 0;
        for (uint256 i = 0; i < count; i++) {
            ISICEscrow.Task memory t = escrow.getTask(i);
            if (t.status == status) {
                temp[found++] = t;
            }
        }
        ISICEscrow.Task[] memory result = new ISICEscrow.Task[](found);
        for (uint256 i = 0; i < found; i++) {
            result[i] = temp[i];
        }
        return result;
    }
}