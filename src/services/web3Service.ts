import { ethers } from 'ethers';
import Web3 from 'web3';
import { EthereumProvider } from '@walletconnect/ethereum-provider';
import { WalletConnectModal } from '@walletconnect/modal';

// 支持的链配置
export const SUPPORTED_CHAINS = {
  ethereum: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrls: ['https://mainnet.infura.io/v3/YOUR_INFURA_KEY'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://etherscan.io']
  },
  polygon: {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrls: ['https://polygon-rpc.com'],
    nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
    blockExplorerUrls: ['https://polygonscan.com']
  },
  arbitrum: {
    chainId: 42161,
    name: 'Arbitrum One',
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://arbiscan.io']
  },
  optimism: {
    chainId: 10,
    name: 'Optimism',
    rpcUrls: ['https://mainnet.optimism.io'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://optimistic.etherscan.io']
  },
  base: {
    chainId: 8453,
    name: 'Base',
    rpcUrls: ['https://mainnet.base.org'],
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    blockExplorerUrls: ['https://basescan.org']
  }
};

// NFT合约ABI（简化版）
export const NFT_CONTRACT_ABI = [
  {
    "constant": false,
    "inputs": [
      { "name": "to", "type": "address" },
      { "name": "tokenURI", "type": "string" }
    ],
    "name": "mint",
    "outputs": [
      { "name": "", "type": "uint256" }
    ],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "constant": false,
    "inputs": [
      { "name": "to", "type": "address" },
      { "name": "tokenURIs", "type": "string[]" }
    ],
    "name": "batchMint",
    "outputs": [
      { "name": "", "type": "uint256[]" }
    ],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [
      { "name": "tokenId", "type": "uint256" }
    ],
    "name": "tokenURI",
    "outputs": [
      { "name": "", "type": "string" }
    ],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  }
];

// 钱包连接状态
interface WalletState {
  address: string | null;
  chainId: number | null;
  provider: ethers.providers.Web3Provider | null;
  web3: Web3 | null;
  walletType: 'metamask' | 'walletconnect' | null;
}

class Web3Service {
  private walletState: WalletState = {
    address: null,
    chainId: null,
    provider: null,
    web3: null,
    walletType: null
  };
  
  private walletConnectProvider: EthereumProvider | null = null;
  private walletConnectModal: WalletConnectModal | null = null;
  
  // 初始化WalletConnect
  private initWalletConnect() {
    this.walletConnectProvider = EthereumProvider.init({
      projectId: 'YOUR_WALLETCONNECT_PROJECT_ID',
      chains: Object.values(SUPPORTED_CHAINS).map(chain => chain.chainId),
      showQrModal: false
    });
    
    this.walletConnectModal = new WalletConnectModal({
      projectId: 'YOUR_WALLETCONNECT_PROJECT_ID',
      chains: Object.values(SUPPORTED_CHAINS).map(chain => chain.chainId)
    });
  }
  
  // 连接钱包
  async connectWallet(walletType: 'metamask' | 'walletconnect'): Promise<WalletState> {
    try {
      if (walletType === 'metamask') {
        return await this.connectMetaMask();
      } else if (walletType === 'walletconnect') {
        return await this.connectWalletConnect();
      } else {
        throw new Error('Unsupported wallet type');
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  }
  
  // 连接MetaMask
  private async connectMetaMask(): Promise<WalletState> {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed');
    }
    
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const web3 = new Web3(window.ethereum);
    
    // 请求账户访问
    const accounts = await provider.send('eth_requestAccounts', []);
    const address = accounts[0];
    
    // 获取当前链ID
    const network = await provider.getNetwork();
    const chainId = network.chainId;
    
    // 更新状态
    this.walletState = {
      address,
      chainId,
      provider,
      web3,
      walletType: 'metamask'
    };
    
    // 监听账户变化
    window.ethereum.on('accountsChanged', (accounts: string[]) => {
      this.walletState.address = accounts[0] || null;
    });
    
    // 监听链变化
    window.ethereum.on('chainChanged', (chainId: number) => {
      this.walletState.chainId = chainId;
    });
    
    return this.walletState;
  }
  
  // 连接WalletConnect
  private async connectWalletConnect(): Promise<WalletState> {
    if (!this.walletConnectProvider || !this.walletConnectModal) {
      this.initWalletConnect();
    }
    
    if (!this.walletConnectProvider || !this.walletConnectModal) {
      throw new Error('Failed to initialize WalletConnect');
    }
    
    // 显示连接模态框
    await this.walletConnectModal.connect();
    
    // 等待连接成功
    await this.walletConnectProvider.connect();
    
    const provider = new ethers.providers.Web3Provider(this.walletConnectProvider as any);
    const web3 = new Web3(this.walletConnectProvider as any);
    
    // 获取账户
    const accounts = await provider.listAccounts();
    const address = accounts[0];
    
    // 获取链ID
    const network = await provider.getNetwork();
    const chainId = network.chainId;
    
    // 更新状态
    this.walletState = {
      address,
      chainId,
      provider,
      web3,
      walletType: 'walletconnect'
    };
    
    // 监听账户变化
    this.walletConnectProvider.on('accountsChanged', (accounts: string[]) => {
      this.walletState.address = accounts[0] || null;
    });
    
    // 监听链变化
    this.walletConnectProvider.on('chainChanged', (chainId: number) => {
      this.walletState.chainId = chainId;
    });
    
    return this.walletState;
  }
  
  // 断开钱包连接
  async disconnectWallet(): Promise<void> {
    if (this.walletState.walletType === 'walletconnect' && this.walletConnectProvider) {
      await this.walletConnectProvider.disconnect();
    }
    
    this.walletState = {
      address: null,
      chainId: null,
      provider: null,
      web3: null,
      walletType: null
    };
  }
  
  // 切换链
  async switchChain(chainId: number): Promise<void> {
    if (!this.walletState.provider) {
      throw new Error('No wallet connected');
    }
    
    try {
      // 检查链是否支持
      const chainConfig = Object.values(SUPPORTED_CHAINS).find(chain => chain.chainId === chainId);
      if (!chainConfig) {
        throw new Error('Chain not supported');
      }
      
      if (this.walletState.walletType === 'metamask') {
        // 使用MetaMask的wallet_switchEthereumChain方法
        await this.walletState.provider.send('wallet_switchEthereumChain', [{
          chainId: `0x${chainId.toString(16)}`
        }]);
      } else if (this.walletState.walletType === 'walletconnect' && this.walletConnectProvider) {
        // 使用WalletConnect的switchChain方法
        await this.walletConnectProvider.switchChain({
          chainId
        });
      }
      
      // 更新链ID
      this.walletState.chainId = chainId;
    } catch (error: any) {
      // 如果链未添加，尝试添加
      if (error.code === 4902) {
        await this.addChain(chainId);
      } else {
        throw error;
      }
    }
  }
  
  // 添加链
  private async addChain(chainId: number): Promise<void> {
    if (!this.walletState.provider) {
      throw new Error('No wallet connected');
    }
    
    const chainConfig = Object.values(SUPPORTED_CHAINS).find(chain => chain.chainId === chainId);
    if (!chainConfig) {
      throw new Error('Chain not supported');
    }
    
    await this.walletState.provider.send('wallet_addEthereumChain', [{
      chainId: `0x${chainId.toString(16)}`,
      chainName: chainConfig.name,
      rpcUrls: chainConfig.rpcUrls,
      nativeCurrency: chainConfig.nativeCurrency,
      blockExplorerUrls: chainConfig.blockExplorerUrls
    }]);
    
    // 更新链ID
    this.walletState.chainId = chainId;
  }
  
  // 获取当前钱包状态
  getWalletState(): WalletState {
    return this.walletState;
  }
  
  // 获取合约实例
  getContract(address: string, abi = NFT_CONTRACT_ABI) {
    if (!this.walletState.provider) {
      throw new Error('No wallet connected');
    }
    
    return new ethers.Contract(address, abi, this.walletState.provider.getSigner());
  }
  
  // 检查钱包是否连接
  isConnected(): boolean {
    return !!this.walletState.address;
  }
  
  // 检查是否在支持的链上
  isOnSupportedChain(): boolean {
    if (!this.walletState.chainId) {
      return false;
    }
    
    return Object.values(SUPPORTED_CHAINS).some(chain => chain.chainId === this.walletState.chainId);
  }
  
  // 获取当前链的配置
  getCurrentChainConfig() {
    if (!this.walletState.chainId) {
      return null;
    }
    
    return Object.values(SUPPORTED_CHAINS).find(chain => chain.chainId === this.walletState.chainId) || null;
  }
}

// 导出单例
export const web3Service = new Web3Service();
export default web3Service;