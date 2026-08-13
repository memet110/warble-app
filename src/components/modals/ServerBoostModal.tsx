'use client'

import { useState, useEffect } from 'react'
import { fetchPlans, fetchServerPlan, upgradeServerPlan } from '@/app/channels/subscription-actions'
import { useModalStore } from '@/hooks/useModalStore'
import { Sparkles, Check, Loader2 } from 'lucide-react'

export function ServerBoostModal() {
  const { isOpen, type, data, onClose } = useModalStore()
  const isModalOpen = isOpen && type === 'serverBoost'
  const serverId = data.serverId!

  const [plans, setPlans] = useState<any[]>([])
  const [currentPlan, setCurrentPlan] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isModalOpen && serverId) {
      loadData()
    }
  }, [isModalOpen, serverId])

  async function loadData() {
    setLoading(true)
    setError(null)
    const [plansRes, serverRes] = await Promise.all([
      fetchPlans(),
      fetchServerPlan(serverId)
    ])

    if (plansRes.error) {
      setError(plansRes.error)
    } else {
      setPlans(plansRes.data || [])
    }
    
    if (serverRes.plan) {
      setCurrentPlan(serverRes.plan)
    }
    setLoading(false)
  }

  async function handleUpgrade(planId: string) {
    setActionLoading(planId)
    setError(null)
    const res = await upgradeServerPlan(serverId, planId)
    if (res.error) {
      setError(res.error)
    } else {
      await loadData()
    }
    setActionLoading(null)
  }

  if (!isModalOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#1e1f22] w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 pb-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
          >
            ✕
          </button>
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-yellow-300" />
            <h2 className="text-3xl font-bold">Server Boost</h2>
          </div>
          <p className="text-indigo-100">
            Unlock premium features for your community. Elevate your server to the next level!
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#2b2d31]">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-md text-red-400 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {plans.map((plan) => {
                const isCurrent = currentPlan?.id === plan.id
                const isUltra = plan.id === 'ultra'
                const isPro = plan.id === 'pro'
                
                return (
                  <div 
                    key={plan.id}
                    className={`relative flex flex-col bg-[#1e1f22] rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                      isCurrent 
                        ? 'border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.2)]' 
                        : isUltra
                          ? 'border-fuchsia-500/30 hover:border-fuchsia-500/60'
                          : isPro
                            ? 'border-blue-500/30 hover:border-blue-500/60'
                            : 'border-transparent hover:border-white/10'
                    }`}
                  >
                    {isCurrent && (
                      <div className="absolute top-0 left-0 right-0 bg-indigo-500 text-white text-xs font-bold text-center py-1 uppercase tracking-wider">
                        Current Plan
                      </div>
                    )}
                    
                    <div className="p-5 flex-1 mt-4">
                      <h3 className="text-xl font-bold text-white mb-1 uppercase">{plan.name}</h3>
                      <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-3xl font-extrabold text-white">
                          ${plan.price_monthly}
                        </span>
                        <span className="text-zinc-400 text-sm">/mo</span>
                      </div>
                      
                      <ul className="space-y-3 mb-6">
                        {plan.features?.map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-zinc-300">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-5 pt-0 mt-auto">
                      <button
                        onClick={() => handleUpgrade(plan.id)}
                        disabled={isCurrent || actionLoading !== null}
                        className={`w-full py-2.5 rounded-lg font-medium transition-all ${
                          isCurrent
                            ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                            : isUltra
                              ? 'bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white hover:opacity-90 shadow-lg'
                              : isPro
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-90 shadow-lg'
                                : 'bg-indigo-500 text-white hover:bg-indigo-600'
                        }`}
                      >
                        {actionLoading === plan.id ? (
                          <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                        ) : isCurrent ? (
                          'Active'
                        ) : (
                          'Select Plan'
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
