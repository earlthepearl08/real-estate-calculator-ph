"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import {
  Calculator,
  Home,
  Banknote,
  PiggyBank,
  TrendingUp,
  FileText,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";

export default function CalculatorPage() {
  // Property details
  const [propertyPrice, setPropertyPrice] = useState(5000000);

  // Loan settings
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [loanTerm, setLoanTerm] = useState(20);
  const [loanType, setLoanType] = useState<"bank" | "pagibig">("bank");
  const [bankInterestRate, setBankInterestRate] = useState(7);

  // Calculate Pag-IBIG rate based on term
  const getPagibigRate = (term: number) => {
    if (term <= 10) return 5.5;
    if (term <= 20) return 6.25;
    return 7;
  };

  const interestRate = loanType === "bank" ? bankInterestRate : getPagibigRate(loanTerm);

  // Calculate loan details
  const downPayment = propertyPrice * (downPaymentPercent / 100);
  const loanAmount = propertyPrice - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = loanTerm * 12;

  const monthlyPayment = monthlyRate > 0
    ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1)
    : loanAmount / numPayments;

  const totalPayment = monthlyPayment * numPayments;
  const totalInterest = totalPayment - loanAmount;

  // Closing costs
  const docStampTax = propertyPrice * 0.015;
  const transferTax = propertyPrice * 0.005;
  const registrationFee = propertyPrice * 0.01;
  const notarialFee = propertyPrice * 0.01;
  const miscFees = propertyPrice * 0.005; // Insurance, appraisal, etc.
  const totalClosingCosts = docStampTax + transferTax + registrationFee + notarialFee + miscFees;

  // Total cash needed
  const totalCashNeeded = downPayment + totalClosingCosts;

  // Income requirement (typically 30-35% of gross income should cover housing)
  const suggestedMinIncome = monthlyPayment / 0.35;

  // Pre-selling payment scheme
  const [reservationFee, setReservationFee] = useState(25000);
  const [spotDPPercent, setSpotDPPercent] = useState(10);
  const [dpInstallmentMonths, setDpInstallmentMonths] = useState(24);

  const spotDP = propertyPrice * (spotDPPercent / 100);
  const remainingDP = downPayment - spotDP - reservationFee;
  const monthlyDPInstallment = remainingDP > 0 ? remainingDP / dpInstallmentMonths : 0;

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <Badge className="mb-4">Free Tool</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center justify-center gap-3">
            <Calculator className="h-8 w-8 text-primary" />
            Affordability Calculator
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Calculate your monthly payments, compare Bank vs Pag-IBIG loans, and understand all the costs involved in buying a property in the Philippines.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calculator Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Price */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Property Price
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl font-bold">{formatPrice(propertyPrice)}</span>
                    </div>
                    <Input
                      type="number"
                      value={propertyPrice}
                      onChange={(e) => setPropertyPrice(Number(e.target.value))}
                      className="text-lg"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[3000000, 5000000, 8000000, 10000000, 15000000, 25000000].map((price) => (
                      <Button
                        key={price}
                        variant={propertyPrice === price ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPropertyPrice(price)}
                      >
                        {formatPrice(price)}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loan Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Banknote className="h-5 w-5" />
                  Loan Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Loan Type */}
                <div>
                  <label className="text-sm font-medium mb-3 block">Loan Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setLoanType("bank")}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        loanType === "bank"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Banknote className="h-5 w-5 text-primary" />
                        <span className="font-semibold">Bank Loan</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Higher loan amounts, flexible terms
                      </p>
                      <Badge variant="outline" className="mt-2">~{bankInterestRate}% interest</Badge>
                    </button>

                    <button
                      onClick={() => setLoanType("pagibig")}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        loanType === "pagibig"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <PiggyBank className="h-5 w-5 text-primary" />
                        <span className="font-semibold">Pag-IBIG Fund</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Lower interest, max ₱6M loan
                      </p>
                      <Badge variant="outline" className="mt-2">5.5-7% interest</Badge>
                    </button>
                  </div>
                </div>

                {/* Down Payment */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium">Down Payment</label>
                    <span className="font-semibold">{downPaymentPercent}% ({formatPrice(downPayment)})</span>
                  </div>
                  <Slider
                    value={[downPaymentPercent]}
                    onValueChange={(value) => setDownPaymentPercent(value[0])}
                    max={50}
                    min={5}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Loan Amount: {formatPrice(loanAmount)}
                  </p>
                </div>

                {/* Loan Term */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium">Loan Term</label>
                    <span className="font-semibold">{loanTerm} years</span>
                  </div>
                  <Slider
                    value={[loanTerm]}
                    onValueChange={(value) => setLoanTerm(value[0])}
                    max={30}
                    min={5}
                    step={5}
                  />
                </div>

                {/* Interest Rate (only for bank) */}
                {loanType === "bank" && (
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium">Interest Rate</label>
                      <span className="font-semibold">{bankInterestRate}% per year</span>
                    </div>
                    <Slider
                      value={[bankInterestRate]}
                      onValueChange={(value) => setBankInterestRate(value[0])}
                      max={15}
                      min={4}
                      step={0.25}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Typical bank rates: 6-9% for the first 3-5 years (fixed), then adjustable
                    </p>
                  </div>
                )}

                {/* Pag-IBIG rate info */}
                {loanType === "pagibig" && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-2">Pag-IBIG Interest Rates</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>1-10 years</span>
                        <span className="font-semibold">5.5%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>11-20 years</span>
                        <span className="font-semibold">6.25%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>21-30 years</span>
                        <span className="font-semibold">7%</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Your rate: <span className="font-semibold text-primary">{interestRate}%</span> (based on {loanTerm}-year term)
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pre-selling Calculator */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Pre-selling Payment Scheme
                </CardTitle>
                <CardDescription>
                  For pre-selling properties, the down payment is usually spread over the construction period
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Reservation Fee</label>
                    <Input
                      type="number"
                      value={reservationFee}
                      onChange={(e) => setReservationFee(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Spot DP (%)</label>
                    <Input
                      type="number"
                      value={spotDPPercent}
                      onChange={(e) => setSpotDPPercent(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">DP Installment (months)</label>
                    <Input
                      type="number"
                      value={dpInstallmentMonths}
                      onChange={(e) => setDpInstallmentMonths(Number(e.target.value))}
                    />
                  </div>
                </div>

                {remainingDP > 0 && (
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-3">Pre-selling Payment Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>1. Reservation Fee (upon booking)</span>
                        <span className="font-semibold">{formatPrice(reservationFee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>2. Spot Down Payment ({spotDPPercent}%)</span>
                        <span className="font-semibold">{formatPrice(spotDP)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>3. DP Balance ({formatPrice(remainingDP)} ÷ {dpInstallmentMonths} months)</span>
                        <span className="font-semibold">{formatPrice(monthlyDPInstallment)}/month</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t">
                        <span>4. Monthly Amortization (after turnover)</span>
                        <span className="font-semibold text-primary">{formatPrice(monthlyPayment)}/month</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results Sidebar */}
          <div className="space-y-6">
            {/* Monthly Payment */}
            <Card className="border-primary">
              <CardContent className="p-6 text-center">
                <p className="text-sm text-muted-foreground mb-1">Monthly Amortization</p>
                <p className="text-4xl font-bold text-primary mb-4">
                  {formatPrice(monthlyPayment)}
                </p>
                <p className="text-sm text-muted-foreground">
                  for {loanTerm} years at {interestRate}% ({loanType === "pagibig" ? "Pag-IBIG" : "Bank"})
                </p>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Property Price</span>
                    <span className="font-medium">{formatPrice(propertyPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Down Payment ({downPaymentPercent}%)</span>
                    <span className="font-medium">{formatPrice(downPayment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Loan Amount</span>
                    <span className="font-medium">{formatPrice(loanAmount)}</span>
                  </div>
                </div>

                <hr />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Interest</span>
                    <span className="font-medium">{formatPrice(totalInterest)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Payment</span>
                    <span className="font-medium">{formatPrice(totalPayment)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Closing Costs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Closing Costs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Documentary Stamp Tax (1.5%)</span>
                  <span>{formatPrice(docStampTax)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Transfer Tax (0.5%)</span>
                  <span>{formatPrice(transferTax)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Registration Fee (1%)</span>
                  <span>{formatPrice(registrationFee)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Notarial Fee (1%)</span>
                  <span>{formatPrice(notarialFee)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Misc. Fees (0.5%)</span>
                  <span>{formatPrice(miscFees)}</span>
                </div>
                <hr />
                <div className="flex justify-between font-semibold">
                  <span>Total Closing Costs</span>
                  <span>{formatPrice(totalClosingCosts)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Cash Needed */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Cash Needed to Close
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Down Payment</span>
                    <span>{formatPrice(downPayment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Closing Costs</span>
                    <span>{formatPrice(totalClosingCosts)}</span>
                  </div>
                  <hr className="border-primary/20" />
                  <div className="flex justify-between text-lg font-bold text-primary">
                    <span>Total</span>
                    <span>{formatPrice(totalCashNeeded)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Income Suggestion */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <HelpCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Suggested Monthly Income</p>
                    <p className="text-lg font-semibold">{formatPrice(suggestedMinIncome)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Based on 35% debt-to-income ratio
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Tips for Buyers
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>• Get pre-approved before property hunting</p>
                <p>• Compare rates from multiple banks</p>
                <p>• Factor in monthly association dues</p>
                <p>• Check developer track record for pre-selling</p>
                <p>• Budget for renovation/furnishing costs</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
