// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../../contracts/DemoToken.sol";

contract DemoTokenTest is Test {
    DemoToken token;
    address alice = address(0xA11CE);
    address bob   = address(0xB0B);

    function setUp() public {
        token = new DemoToken();
    }

    function testInitialSupplyToOwner() public {
        assertGt(token.balanceOf(address(this)), 0);
    }

    function testMintOnlyOwner() public {
        token.mint(alice, 100);
        assertEq(token.balanceOf(alice), 100);

        vm.prank(alice);
        vm.expectRevert(); // Ownable: caller is not the owner
        token.mint(bob, 50);
    }

    function testTransfer() public {
        token.transfer(alice, 1e18);
        vm.prank(alice);
        token.transfer(bob, 5e17);
        assertEq(token.balanceOf(bob), 5e17);
    }
}
