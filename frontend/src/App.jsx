import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Wallet, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Search,
  ArrowRight
} from 'lucide-react';
import { connectWallet, getContract, getStatusLabel, getStatusClass } from './utils/contract';

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [freelancerAddr, setFreelancerAddr] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  const handleConnect = async () => {
    const connection = await connectWallet();
    if (connection) {
      setAccount(connection.address);
      setProvider(connection.provider);
      setSigner(connection.signer);
      const contractInstance = getContract(connection.signer);
      setContract(contractInstance);
      fetchJobs(contractInstance);
    }
  };

  const fetchJobs = async (contractInstance) => {
    setLoading(true);
    try {
      const count = await contractInstance.jobCount();
      const jobList = [];
      for (let i = 1; i <= count.toNumber(); i++) {
        const job = await contractInstance.getJobDetails(i);
        jobList.push({
          id: i,
          client: job.client,
          freelancer: job.freelancer,
          amount: ethers.utils.formatEther(job.amount),
          description: job.description,
          status: job.status
        });
      }
      setJobs(jobList.reverse()); // Newest first
    } catch (error) {
      console.error("Error fetching jobs", error);
    }
    setLoading(false);
  };

  const createJob = async (e) => {
    e.preventDefault();
    if (!contract) return;
    try {
      const tx = await contract.createJob(freelancerAddr, description, {
        value: ethers.utils.parseEther(amount)
      });
      await tx.wait();
      setIsModalOpen(false);
      fetchJobs(contract);
    } catch (error) {
      console.error("Error creating job", error);
    }
  };

  const releasePayment = async (id) => {
    try {
      const tx = await contract.releasePayment(id);
      await tx.wait();
      fetchJobs(contract);
    } catch (error) {
      console.error("Error releasing payment", error);
    }
  };

  const refundClient = async (id) => {
    try {
      const tx = await contract.refundClient(id);
      await tx.wait();
      fetchJobs(contract);
    } catch (error) {
      console.error("Error refunding client", error);
    }
  };

  const raiseDispute = async (id) => {
    try {
      const tx = await contract.raiseDispute(id);
      await tx.wait();
      fetchJobs(contract);
    } catch (error) {
      console.error("Error raising dispute", error);
    }
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Navbar */}
      <nav className="glass" style={{ position: 'sticky', top: '20px', zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 2rem', margin: '20px auto', maxWidth: '1160px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 15px rgba(249, 115, 22, 0.4)' }}>
            <div style={{ width: '12px', height: '12px', border: '2px solid white', borderRadius: '2px' }}></div>
          </div>
          <h2 className="header-gradient" style={{ fontSize: '1.5rem', marginBottom: 0 }}>CryptoEscrow</h2>
        </div>
        <button onClick={handleConnect} className="btn btn-primary" style={{ height: '42px', padding: '0 20px' }}>
          <Wallet size={18} />
          <span>{account ? `${account.substring(0, 6)}...${account.substring(account.length - 4)}` : "Connect Wallet"}</span>
        </button>
      </nav>

      <div className="container">
        {/* Hero Section */}
        <section style={{ padding: '6rem 0 4rem', textAlign: 'center', position: 'relative' }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="badge badge-active" style={{ marginBottom: '1.5rem' }}>
              Next-Gen Decentralized Escrow
            </span>
            <h1 style={{ fontSize: '4rem', lineHeight: '1.1', marginBottom: '1.5rem' }} className="text-gradient">
              Secure Your Freelance <br /> 
              Work with <span className="header-gradient">Trustless Escrow</span>
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto 2.5rem' }}>
              Eliminate payment risks. Funds are held in smart contracts and released only when work is verified. Pure, decentralized transparency.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
                <Plus size={22} /> Create Escrow
              </button>
              <button className="btn btn-outline" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
                <Search size={20} /> Browse Jobs
              </button>
            </div>
          </motion.div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-3" style={{ marginBottom: '4rem' }}>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Volume Secured</p>
            <h2 style={{ fontSize: '2.5rem' }}>{jobs.length} <span style={{ fontSize: '1rem', color: 'var(--primary)' }}>Jobs</span></h2>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass" style={{ padding: '2rem', textAlign: 'center', borderTopColor: 'var(--primary)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Active locked Funds</p>
            <h2 style={{ fontSize: '2.5rem' }}>{jobs.reduce((acc, job) => acc + (job.status === 0 ? parseFloat(job.amount) : 0), 0).toFixed(2)} <span style={{ fontSize: '1rem', color: 'var(--primary)' }}>CORE</span></h2>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Network Status</p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', background: '#4ade80', borderRadius: '50%', boxShadow: '0 0 10px #4ade80' }}></div>
              <h2 style={{ fontSize: '2.5rem' }}>Live</h2>
            </div>
          </motion.div>
        </div>

        {/* Agreements Section */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.8rem' }}>Active Escrows</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Real-time status of your smart-contract agreements.</p>
            </div>
            <button onClick={() => fetchJobs(contract)} className="btn btn-outline" style={{ height: '42px' }}>
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              <span>Refresh Chain</span>
            </button>
          </div>

          <div className="grid" style={{ gap: '1.25rem' }}>
            <AnimatePresence>
              {jobs.map((job, idx) => (
                <motion.div 
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass" 
                  style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                      <span className={`badge badge-${getStatusClass(job.status)}`}>
                        {getStatusLabel(job.status)}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>ID: ECR-{job.id.toString().padStart(4, '0')}</span>
                    </div>
                    <h4 style={{ fontSize: '1.4rem', marginBottom: '10px' }}>{job.description}</h4>
                    <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>
                      <p>Client: <span style={{ color: '#fff' }}>{job.client.substring(0,6)}...{job.client.substring(38)}</span></p>
                      <p>Freelancer: <span style={{ color: '#fff' }}>{job.freelancer.substring(0,6)}...{job.freelancer.substring(38)}</span></p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '180px' }}>
                    <h3 style={{ fontSize: '2rem', marginBottom: '15px' }} className="text-gradient">{job.amount} <span style={{ fontSize: '1rem', color: 'var(--primary)' }}>CORE</span></h3>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      {job.status === 0 && account === job.client && (
                        <button onClick={() => releasePayment(job.id)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                          Release Funds
                        </button>
                      )}
                      {job.status === 0 && account === job.freelancer && (
                        <button onClick={() => refundClient(job.id)} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '13px' }}>
                          Give Refund
                        </button>
                      )}
                      {job.status === 0 && (account === job.client || account === job.freelancer) && (
                        <button onClick={() => raiseDispute(job.id)} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '13px', border: '1px solid var(--secondary)', color: 'var(--secondary)' }}>
                          Dispute
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {jobs.length === 0 && !loading && (
              <div className="glass" style={{ padding: '5rem', textAlign: 'center' }}>
                <AlertTriangle size={48} color="var(--primary)" style={{ marginBottom: '1.5rem', opacity: 0.5 }} />
                <h3 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No Active Escrows</h3>
                <p style={{ color: 'var(--text-muted)' }}>You don't have any active agreements yet. Create one to start working securely.</p>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary" style={{ marginTop: '2rem' }}>
                  <Plus size={20} /> Create New Job
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer style={{ marginTop: '6rem', padding: '4rem 0', borderTop: '1px solid var(--glass-border)', textAlign: 'center' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
            <div style={{ width: '24px', height: '24px', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '6px' }}></div>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 0 }}>CryptoEscrow</h4>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '500px', margin: '0 auto' }}>
            The world's most secure decentralized escrow platform for freelancers and clients. Powered by smart contracts.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '2rem' }}>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px' }}>Terms</a>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px' }}>Privacy</a>
            <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '14px' }}>Contract</a>
          </div>
        </div>
      </footer>

      {/* Create Job Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.92)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(12px)' }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass" 
              style={{ width: '100%', maxWidth: '540px', padding: '3rem', position: 'relative' }}
            >
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ position: 'absolute', top: '24px', right: '24px', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <XCircle size={28} />
              </button>
              
              <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Create New Escrow</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Secure funds for your project. Payments are trustless.</p>
              
              <form onSubmit={createJob}>
                <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', color: 'var(--text-muted)' }}>Freelancer Address</label>
                <input type="text" placeholder="0x..." value={freelancerAddr} onChange={(e) => setFreelancerAddr(e.target.value)} required />
                
                <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', color: 'var(--text-muted)' }}>Project Description</label>
                <textarea rows="3" placeholder="Explain the deliverables..." value={description} onChange={(e) => setDescription(e.target.value)} required />
                
                <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px', color: 'var(--text-muted)' }}>Deposit Amount (CORE)</label>
                <div style={{ position: 'relative' }}>
                  <input type="number" step="0.001" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required style={{ paddingRight: '60px' }} />
                  <span style={{ position: 'absolute', right: '15px', top: '15px', color: 'var(--primary)', fontWeight: '700' }}>CORE</span>
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', padding: '16px' }}>
                  <Plus size={20} /> Deploy Escrow Contract
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
