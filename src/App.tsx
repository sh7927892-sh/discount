/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';

type Judgement = '무료배송' | '배송비부과';

interface CalculationResult {
  id: string;
  originalPrice: number;
  discountAmount: number;
  threshold: number;
  paymentAmount: number;
  judgement: Judgement;
  shortfall: number;
  calculatedAt: string;
}

const DEFAULT_THRESHOLD = '5000';

function formatKRW(value: number): string {
  return value.toLocaleString('ko-KR');
}

function getCurrentTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountAmountInput, setDiscountAmountInput] = useState<string>('0');
  const [thresholdInput, setThresholdInput] = useState<string>(DEFAULT_THRESHOLD);

  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [history, setHistory] = useState<CalculationResult[]>([]);

  const executeCalculation = (
    rawPrice: string,
    rawDiscount: string,
    rawThreshold: string
  ) => {
    if (
      rawPrice.trim() === '' ||
      rawDiscount.trim() === '' ||
      rawThreshold.trim() === ''
    ) {
      setErrorMessage('값을확인해주세요');
      setResult(null);
      return;
    }

    const originalPrice = Number(rawPrice);
    const discountAmount = Number(rawDiscount);
    const threshold = Number(rawThreshold);

    if (
      Number.isNaN(originalPrice) ||
      Number.isNaN(discountAmount) ||
      Number.isNaN(threshold) ||
      originalPrice < 0 ||
      discountAmount < 0 ||
      threshold < 0 ||
      discountAmount > originalPrice
    ) {
      setErrorMessage('값을확인해주세요');
      setResult(null);
      return;
    }

    setErrorMessage('');

    const paymentAmount = originalPrice - discountAmount;
    const judgement: Judgement =
      paymentAmount < threshold ? '배송비부과' : '무료배송';
    const shortfall = Math.max(0, threshold - paymentAmount);

    const newResult: CalculationResult = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      originalPrice,
      discountAmount,
      threshold,
      paymentAmount,
      judgement,
      shortfall,
      calculatedAt: getCurrentTimeLabel(),
    };

    setResult(newResult);
    setHistory((prev) => [newResult, ...prev].slice(0, 8));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    executeCalculation(originalPriceInput, discountAmountInput, thresholdInput);
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountAmountInput('0');
    setThresholdInput(DEFAULT_THRESHOLD);
    setErrorMessage('');
    setResult(null);
  };

  const applySample = (price: string, discount: string, threshold: string) => {
    setOriginalPriceInput(price);
    setDiscountAmountInput(discount);
    setThresholdInput(threshold);
    executeCalculation(price, discount, threshold);
  };

  const parsedPrice =
    originalPriceInput.trim() !== '' && !Number.isNaN(Number(originalPriceInput))
      ? Number(originalPriceInput)
      : null;
  const parsedDiscount =
    discountAmountInput.trim() !== '' && !Number.isNaN(Number(discountAmountInput))
      ? Number(discountAmountInput)
      : null;
  const parsedThreshold =
    thresholdInput.trim() !== '' && !Number.isNaN(Number(thresholdInput))
      ? Number(thresholdInput)
      : null;

  const progressRatio =
    result && result.threshold > 0
      ? Math.max(0, Math.min(100, (result.paymentAmount / result.threshold) * 100))
      : result && result.threshold === 0 && result.paymentAmount >= 0
        ? 100
        : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Title Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            무료배송, 결제금액계산기(b형)
          </span>

          <span className="text-sm font-semibold text-slate-700 whitespace-nowrap shrink-0">
            제작자:박승혜
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 space-y-10">
        {/* Page Heading */}
        <section className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            결제금액 및 무료배송 판정
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            상품정가, 할인금액, 무료배송기준을 입력하고 계산하기를 누르면 최종 결제금액과 배송 판정을 바로 확인할 수 있습니다.
          </p>
        </section>

        {/* Primary 2-Column Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 3 Inputs + Calculate Action */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 gap-4">
              <div className="flex items-baseline gap-2.5">
                <h2 className="text-base font-semibold text-slate-900">금액 입력</h2>
                <span className="text-xs text-slate-500">단위: 원 (KRW)</span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>초기화</span>
              </button>
            </div>

            <div className="space-y-5">
              {/* Input 1: 상품정가 */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="original-price"
                    className="block text-sm font-medium text-slate-800"
                  >
                    상품정가
                  </label>
                  {parsedPrice !== null && (
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {formatKRW(parsedPrice)}원
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="original-price"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    placeholder="예: 12000"
                    value={originalPriceInput}
                    onChange={(e) => {
                      setOriginalPriceInput(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full h-12 pl-4 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    원
                  </span>
                </div>
              </div>

              {/* Input 2: 할인금액 */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="discount-amount"
                    className="block text-sm font-medium text-slate-800"
                  >
                    할인금액
                  </label>
                  {parsedDiscount !== null && (
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {formatKRW(parsedDiscount)}원
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="discount-amount"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="100"
                    placeholder="0"
                    value={discountAmountInput}
                    onChange={(e) => {
                      setDiscountAmountInput(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full h-12 pl-4 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    원
                  </span>
                </div>
              </div>

              {/* Input 3: 무료배송기준 */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="free-shipping-threshold"
                    className="block text-sm font-medium text-slate-800"
                  >
                    무료배송기준
                  </label>
                  {parsedThreshold !== null && (
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {formatKRW(parsedThreshold)}원
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="free-shipping-threshold"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="500"
                    placeholder="5000"
                    value={thresholdInput}
                    onChange={(e) => {
                      setThresholdInput(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full h-12 pl-4 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    원
                  </span>
                </div>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 text-sm font-semibold text-red-600 pt-1"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Primary CTA: 계산하기 */}
            <div className="pt-2 space-y-4">
              <button
                type="submit"
                className="w-full h-12 inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>계산하기</span>
              </button>

              {/* Quick sample triggers */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                <span>빠른 예시 입력:</span>
                <button
                  type="button"
                  onClick={() => applySample('12000', '3000', '5000')}
                  className="text-slate-700 hover:text-blue-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  정가 12,000원 · 할인 3,000원
                </button>
                <button
                  type="button"
                  onClick={() => applySample('7000', '3000', '5000')}
                  className="text-slate-700 hover:text-blue-700 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  정가 7,000원 · 할인 3,000원
                </button>
              </div>
            </div>
          </form>

          {/* Right: Calculation Result (결제금액 & 판정) */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between min-h-[420px]">
            {!result ? (
              <div className="flex-1 flex flex-col justify-between space-y-8">
                <div className="space-y-2 border-b border-slate-100 pb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    계산 결과
                  </h2>
                  {errorMessage ? (
                    <div className="flex items-center gap-2 text-sm font-semibold text-red-600 pt-1">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      왼쪽 입력칸에 금액을 입력한 뒤 <strong className="font-semibold text-slate-700">계산하기</strong> 버튼을 누르면 결제금액과 판정이 함께 표시됩니다.
                    </p>
                  )}
                </div>

                <div className="space-y-5 py-4">
                  <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
                    <span className="text-sm text-slate-500">결제금액 계산식</span>
                    <span className="text-sm font-mono tabular-nums text-slate-800">
                      상품정가 - 할인금액
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
                    <span className="text-sm text-slate-500">무료배송 판정</span>
                    <span className="text-sm font-medium text-emerald-700">
                      결제금액 ≥ 무료배송기준 ({formatKRW(parsedThreshold ?? Number(DEFAULT_THRESHOLD))}원)
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
                    <span className="text-sm text-slate-500">배송비부과 판정</span>
                    <span className="text-sm font-medium text-amber-700">
                      결제금액 &lt; 무료배송기준 ({formatKRW(parsedThreshold ?? Number(DEFAULT_THRESHOLD))}원)
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-slate-500">부족분 안내</span>
                    <span className="text-sm font-mono tabular-nums text-slate-700">
                      무료배송기준 - 결제금액
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-400">
                  빈칸, 음수, 또는 할인금액이 상품정가보다 크면 &lsquo;값을확인해주세요&rsquo;가 표시됩니다.
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between space-y-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    계산 결과
                  </h2>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    기준 {formatKRW(result.threshold)}원
                  </span>
                </div>

                {/* Combined Result: 결제금액 + 판정 */}
                <div className="space-y-6">
                  {/* Final Payment Amount */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-slate-500">
                      결제금액
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900">
                        {formatKRW(result.paymentAmount)}
                      </span>
                      <span className="text-xl font-semibold text-slate-700">
                        원
                      </span>
                    </div>
                    <p className="text-xs font-mono tabular-nums text-slate-500 pt-1">
                      {formatKRW(result.originalPrice)}원 (상품정가) −{' '}
                      {formatKRW(result.discountAmount)}원 (할인금액)
                    </p>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Judgement */}
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-slate-500">
                      판정
                    </div>

                    {result.judgement === '무료배송' ? (
                      <div className="flex items-start gap-3.5">
                        <div className="mt-0.5 text-emerald-600 shrink-0">
                          <Truck className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold tracking-tight text-emerald-700">
                              무료배송
                            </span>
                            <CheckCircle2
                              className="w-5 h-5 text-emerald-600"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="text-sm text-slate-600">
                            {result.paymentAmount > result.threshold
                              ? `결제금액이 무료배송기준(${formatKRW(result.threshold)}원)보다 ${formatKRW(result.paymentAmount - result.threshold)}원 높아 무료배송 대상입니다.`
                              : `결제금액이 무료배송기준(${formatKRW(result.threshold)}원)을 충족하여 무료배송 대상입니다.`}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3.5">
                        <div className="mt-0.5 text-amber-600 shrink-0">
                          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="text-2xl font-bold tracking-tight text-amber-700">
                            배송비부과
                          </div>
                          <p className="text-sm font-semibold text-slate-900">
                            {formatKRW(result.shortfall)}원더 구매하면 무료배송
                          </p>
                          <p className="text-xs font-mono tabular-nums text-slate-500">
                            부족금액: {formatKRW(result.threshold)}원 (무료배송기준) −{' '}
                            {formatKRW(result.paymentAmount)}원 (결제금액) ={' '}
                            {formatKRW(result.shortfall)}원
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Threshold Progress Bar */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>무료배송기준 달성률</span>
                    <span className="font-mono tabular-nums text-slate-700">
                      {formatKRW(Math.max(0, result.paymentAmount))}원 /{' '}
                      {formatKRW(result.threshold)}원
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        result.judgement === '무료배송'
                          ? 'bg-emerald-600'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${progressRatio}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Calculation History Table */}
        {history.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900">
                최근 계산 내역
              </h2>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>내역 지우기</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-4">시간</th>
                    <th className="py-2.5 px-4 text-right">상품정가</th>
                    <th className="py-2.5 px-4 text-right">할인금액</th>
                    <th className="py-2.5 px-4 text-right">무료배송기준</th>
                    <th className="py-2.5 px-4 text-right">결제금액</th>
                    <th className="py-2.5 px-4 text-right">판정</th>
                    <th className="py-2.5 pl-4 text-right">부족분 안내</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {history.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {item.calculatedAt}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {formatKRW(item.originalPrice)}원
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        −{formatKRW(item.discountAmount)}원
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {formatKRW(item.threshold)}원
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatKRW(item.paymentAmount)}원
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-semibold whitespace-nowrap ${
                          item.judgement === '무료배송'
                            ? 'text-emerald-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {item.judgement}
                      </td>
                      <td className="py-3 pl-4 text-right text-xs text-slate-600 whitespace-nowrap">
                        {item.judgement === '배송비부과'
                          ? `${formatKRW(item.shortfall)}원더 구매하면 무료배송`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
