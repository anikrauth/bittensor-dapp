'use client';

import { WalletAccount } from '@/utils/wallet';
import { useState, useEffect } from 'react';
import { ArrowDownUp, RefreshCw } from 'lucide-react';
import { getExchangeRates, startRateUpdates } from '@/utils/api';

const TokenInput = ({ 
  value, 
  onChange, 
  token, 
  balance, 
  onMax,
  readOnly = false 
}: { 
  value: string; 
  onChange: (value: string) => void; 
  token: string; 
  balance: string; 
  onMax?: () => void;
  readOnly?: boolean;
}) => (
  <div className="bg-gray-50 rounded-xl p-4">
    <div className="flex justify-between items-center mb-2">
      <span className="text-sm text-gray-500">From</span>
      <span className="text-sm text-gray-500">Balance: {balance}</span>
    </div>
    <div className="flex items-center">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0.0"
        className="w-full bg-transparent text-2xl font-medium outline-none"
        readOnly={readOnly}
      />
      <div className="flex items-center space-x-2">
        {onMax && (
          <button 
            onClick={onMax}
            className="px-2 py-1 text-xs bg-gray-200 rounded-md text-gray-700 hover:bg-gray-300"
          >
            MAX
          </button>
        )}
        <div className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg">
          <span className="font-medium">{token}</span>
        </div>
      </div>
    </div>
  </div>
);

export default function BuySell({
    accounts,
    balances,
    fromAmount,
    toAmount,
    activeTab,
    setActiveTab,
    setFromAmount,
    setToAmount,
    setError,
    setBalances,
    error,
    handleConnect,
    loading
}:{
    accounts: WalletAccount[];
    balances: {
        tao: string;
        alpha: string;
    };
    fromAmount: string;
    toAmount: string;
    activeTab: 'buy' | 'sell';
    setActiveTab: (tab: 'buy' | 'sell') => void;
    setFromAmount: (amount: string) => void;
    setToAmount: (amount: string) => void;
    setError: (error: string | null) => void;
    setBalances: (
      balances: { tao: string; alpha: string } | 
      ((prev: { tao: string; alpha: string }) => { tao: string; alpha: string })
    ) => void;
    error: string | null;
    handleConnect: () => void;
    loading: boolean;
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [exchangeRate, setExchangeRate] = useState(activeTab === 'buy' ? 10 : 0.1);
  const [isRefreshingRates, setIsRefreshingRates] = useState(false);

  const handleSwap = async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    setIsProcessing(true);
    try {
      // TODO: Implement actual swap logic
      console.log(`Processing swap: ${fromAmount} ${activeTab === 'buy' ? 'TAO' : 'ALPHA'}`);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update balances (mock)
      setBalances(prev => ({
        tao: activeTab === 'buy' 
          ? (parseFloat(prev.tao) - parseFloat(fromAmount)).toFixed(2)
          : (parseFloat(prev.tao) + parseFloat(fromAmount) * 0.1).toFixed(2),
        alpha: activeTab === 'buy' 
          ? (parseFloat(prev.alpha) + parseFloat(fromAmount) * 10).toFixed(2)
          : (parseFloat(prev.alpha) - parseFloat(fromAmount)).toFixed(2)
      }));
      
      // Reset form
      setFromAmount('');
      setToAmount('');
      setError(null);
    } catch (err) {
      console.error('Swap failed:', err);
      setError('Failed to process swap. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Update exchange rate when tab changes
  useEffect(() => {
    setExchangeRate((prevRate) => activeTab === 'buy' ? 1 / prevRate : prevRate);
  }, [activeTab]);

  // Fetch and update exchange rates
  useEffect(() => {
    const updateRates = async () => {
      try {
        const rates = await getExchangeRates();
        setExchangeRate(activeTab === 'buy' ? 1 / rates.alphaToTao : rates.alphaToTao);
      } catch (error) {
        console.error('Failed to fetch exchange rates:', error);
      }
    };

    // Initial fetch
    updateRates();

    // Set up polling for rate updates
    const cleanup = startRateUpdates((rates) => {
      setExchangeRate(activeTab === 'buy' ? 1 / rates.alphaToTao : rates.alphaToTao);
    });

    return () => cleanup();
  }, [activeTab]);

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    if (value && parseFloat(value) > 0) {
      setToAmount((parseFloat(value) * exchangeRate).toFixed(8));
    } else {
      setToAmount('');
    }
  };

  const handleRefreshRates = async () => {
    try {
      setIsRefreshingRates(true);
      const rates = await getExchangeRates();
      setExchangeRate(activeTab === 'buy' ? 1 / rates.alphaToTao : rates.alphaToTao);
      
      // Recalculate toAmount if fromAmount is set
      if (fromAmount && parseFloat(fromAmount) > 0) {
        setToAmount((parseFloat(fromAmount) * exchangeRate).toFixed(8));
      }
    } catch (error) {
      console.error('Failed to refresh rates:', error);
    } finally {
      setIsRefreshingRates(false);
    }
  };

  const handleMaxClick = () => {
    const maxAmount = activeTab === 'buy' ? balances.tao : balances.alpha;
    setFromAmount(maxAmount);
    setToAmount((parseFloat(maxAmount) * exchangeRate).toFixed(8));
  };
    return (
      <div className="p-6">
        {/* Tab Navigation */}
        <div className="flex mb-6">
          <button
            className={`flex-1 py-3 font-medium text-center ${
              activeTab === 'buy'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('buy')}
          >
            {activeTab === 'buy' ? 'Buy' : 'Sell'}
          </button>
        </div>

        {/* Swap Interface */}
        <div className="space-y-4">
          <TokenInput
            value={fromAmount}
            onChange={handleFromAmountChange}
            token={activeTab === 'buy' ? 'TAO' : 'ALPHA'}
            balance={activeTab === 'buy' ? balances.tao : balances.alpha}
            onMax={handleMaxClick}
          />

          <div className="flex justify-center -my-2 z-10 relative">
            <div onClick={() => setActiveTab(activeTab === 'buy' ? 'sell' : 'buy')} className="  p-2 rounded-full border-2 bg-blue-200 border-gray-100 cursor-pointer shadow-sm">
              <ArrowDownUp className='text-blue-500' />
            </div>
          </div>

          <TokenInput
            value={toAmount}
            onChange={setToAmount}
            token={activeTab === 'buy' ? 'ALPHA' : 'TAO'}
            balance={activeTab === 'buy' ? balances.alpha : balances.tao}
            readOnly
          />

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          {!accounts.length ? (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-lg transition-colors disabled:opacity-50"
            >
              {loading ? 'Connecting...' : 'Connect Wallet'}
            </button>
          ) : !fromAmount || parseFloat(fromAmount) <= 0 ? (
            <button
              disabled
              className="w-full py-4 bg-gray-200 text-gray-500 font-medium rounded-xl text-lg cursor-not-allowed"
            >
              Enter an amount
            </button>
          ) : (
            <button
              onClick={handleSwap}
              disabled={isProcessing}
              className={`w-full py-4 ${
                isProcessing ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'
              } text-white font-medium rounded-xl text-lg transition-colors`}
            >
              {isProcessing ? 'Processing...' : 'Swap'}
            </button>
          )}

          <div className="flex items-center justify-center space-x-2 mt-2">
            {fromAmount && parseFloat(fromAmount) > 0 && (
              <div className="text-center text-sm text-gray-500">
                1 {activeTab === 'buy' ? 'TAO' : 'ALPHA'} = {exchangeRate.toFixed(8)} {activeTab === 'buy' ? 'ALPHA' : 'TAO'}
              </div>
            )}
            <button 
              onClick={handleRefreshRates}
              disabled={isRefreshingRates}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              title="Refresh rates"
            >
              <RefreshCw className={`w-4 h-4 text-gray-500 ${isRefreshingRates ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    );
}