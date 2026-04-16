async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log('Deploying contract with the account:', deployer.address);
  console.log('Account balance:', (await deployer.getBalance()).toString());

  // 部署合约
  const EmotionMuseumNFT = await ethers.getContractFactory('EmotionMuseumNFT');
  const nft = await EmotionMuseumNFT.deploy();
  
  await nft.deployed();
  
  console.log('NFT contract deployed to:', nft.address);
  console.log('Please update NFT_CONTRACT_ADDRESS in .env file with this address');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
