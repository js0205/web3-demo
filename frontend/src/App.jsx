import React, { useEffect, useState } from "react";
import { BrowserProvider, Contract, formatUnits, parseUnits } from "ethers";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
];

const TOKEN_ADDR = import.meta.env.VITE_TOKEN_ADDR || ""; // put your deployed address here

async function getSigner() {
  if (!window.ethereum) throw new Error("请安装MetaMask钱包");
  const provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  return await provider.getSigner();
}

async function getErc20() {
  const signer = await getSigner();
  return new Contract(TOKEN_ADDR, ERC20_ABI, signer);
}

export default function App() {
  const [account, setAccount] = useState("");
  const [symbol, setSymbol] = useState("DMT");
  const [decimals, setDecimals] = useState(18);
  const [balance, setBalance] = useState("0");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState("");

  // 连接钱包函数
  async function connectWallet() {
    setIsConnecting(true);
    setError("");
    
    try {
      if (!window.ethereum) {
        throw new Error("请安装MetaMask钱包");
      }
      
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);
      
      // 如果有代币地址，加载代币信息
      if (TOKEN_ADDR) {
        await loadTokenInfo(signer);
      }
      
    } catch (e) {
      console.error("连接钱包失败:", e);
      if (e.code === 4001) {
        setError("用户拒绝了钱包连接请求");
      } else {
        setError(e.message || "连接钱包失败");
      }
    } finally {
      setIsConnecting(false);
    }
  }

  // 加载代币信息
  async function loadTokenInfo(signer) {
    try {
      const erc20 = new Contract(TOKEN_ADDR, ERC20_ABI, signer);
      const addr = await signer.getAddress();
      
      const d = await erc20.decimals();
      setDecimals(Number(d));
      const s = await erc20.symbol();
      setSymbol(s);

      const bal = await erc20.balanceOf(addr);
      setBalance(formatUnits(bal, d));

      // 监听转账事件
      erc20.on("Transfer", async (from, toAddr) => {
        if (from === addr || toAddr === addr) {
          const b = await erc20.balanceOf(addr);
          setBalance(formatUnits(b, d));
        }
      });
    } catch (e) {
      console.error("加载代币信息失败:", e);
      setError("加载代币信息失败: " + e.message);
    }
  }

  // 检查是否已连接
  useEffect(() => {
    if (window.ethereum) {
      // 检查是否已经连接
      window.ethereum.request({ method: 'eth_accounts' })
        .then(accounts => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
            // 如果有代币地址，加载代币信息
            if (TOKEN_ADDR) {
              getSigner().then(loadTokenInfo);
            }
          }
        })
        .catch(console.error);

      // 监听账户和网络变化
      const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
          setAccount("");
          setBalance("0");
        } else {
          setAccount(accounts[0]);
          if (TOKEN_ADDR) {
            getSigner().then(loadTokenInfo);
          }
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum?.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  async function onTransfer() {
    if (!account) {
      setError("请先连接钱包");
      return;
    }
    
    try {
      setError("");
      const erc20 = await getErc20();
      const tx = await erc20.transfer(to, parseUnits(amount || "0", decimals));
      await tx.wait();
      alert("转账成功: " + tx.hash);
      setTo("");
      setAmount("");
    } catch (e) {
      console.error("转账失败:", e);
      setError(e?.message ?? "转账失败");
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 600 }}>
      <h2>ERC20 钱包演示</h2>
      
      {/* 钱包连接状态 */}
      <div style={{ marginBottom: 20 }}>
        {!account ? (
          <div>
            <button 
              onClick={connectWallet} 
              disabled={isConnecting}
              style={{
                padding: "10px 20px",
                fontSize: "16px",
                backgroundColor: "#4CAF50",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: isConnecting ? "not-allowed" : "pointer"
              }}
            >
              {isConnecting ? "连接中..." : "连接 MetaMask 钱包"}
            </button>
            {!window.ethereum && (
              <p style={{ color: "orange", marginTop: 10 }}>
                请先安装 MetaMask 钱包扩展
              </p>
            )}
          </div>
        ) : (
          <div style={{ color: "green" }}>
            ✅ 已连接: {account.slice(0, 6)}...{account.slice(-4)}
          </div>
        )}
      </div>

      {/* 错误信息 */}
      {error && (
        <div style={{ 
          padding: "10px", 
          backgroundColor: "#ffebee", 
          color: "#c62828", 
          borderRadius: "5px",
          marginBottom: 20
        }}>
          {error}
        </div>
      )}

      {/* 代币信息 */}
      {account && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ marginBottom: 8 }}>
            余额: <b>{balance}</b> {symbol}
          </div>
          {!TOKEN_ADDR && (
            <p style={{ color: "orange", fontSize: "14px" }}>
              请在 .env 文件中配置 VITE_TOKEN_ADDR
            </p>
          )}
        </div>
      )}

      {/* 转账功能 */}
      {account && TOKEN_ADDR && (
        <div style={{ 
          border: "1px solid #ddd", 
          padding: "20px", 
          borderRadius: "5px",
          backgroundColor: "#f9f9f9"
        }}>
          <h3>转账代币</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input 
              placeholder="接收地址" 
              value={to} 
              onChange={e=>setTo(e.target.value)} 
              style={{ flex: 1, padding: "8px" }}
            />
            <input 
              placeholder="数量" 
              value={amount} 
              onChange={e=>setAmount(e.target.value)} 
              style={{ width: 140, padding: "8px" }}
            />
            <button 
              onClick={onTransfer}
              style={{
                padding: "8px 16px",
                backgroundColor: "#2196F3",
                color: "white",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer"
              }}
            >
              转账
            </button>
          </div>
        </div>
      )}

      {/* 说明信息 */}
      <div style={{ marginTop: 20, fontSize: 12, opacity: 0.8 }}>
        <p>这是一个 Web3 演示应用，展示了如何：</p>
        <ul>
          <li>连接 MetaMask 钱包</li>
          <li>读取 ERC20 代币余额</li>
          <li>发送代币转账交易</li>
        </ul>
        <p>请确保 MetaMask 连接到正确的网络（如 Sepolia 测试网）</p>
      </div>
    </div>
  );
}
