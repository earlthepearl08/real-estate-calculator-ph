from fastapi import APIRouter
from pydantic import BaseModel
from decimal import Decimal
from typing import Optional

router = APIRouter()

class LoanCalculationRequest(BaseModel):
    property_price: Decimal
    down_payment_percent: Decimal = Decimal("20")
    loan_term_years: int = 20
    interest_rate: Decimal = Decimal("6.5")  # Annual rate
    loan_type: str = "bank"  # "bank" or "pagibig"

class LoanCalculationResponse(BaseModel):
    property_price: Decimal
    down_payment: Decimal
    loan_amount: Decimal
    monthly_amortization: Decimal
    total_interest: Decimal
    total_payment: Decimal

    # Additional costs
    documentary_stamp_tax: Decimal
    transfer_tax: Decimal
    registration_fee: Decimal
    notarial_fee: Decimal
    total_closing_costs: Decimal

    grand_total: Decimal

@router.post("/loan", response_model=LoanCalculationResponse)
def calculate_loan(request: LoanCalculationRequest):
    price = float(request.property_price)
    dp_percent = float(request.down_payment_percent) / 100
    rate = float(request.interest_rate) / 100 / 12  # Monthly rate
    term = request.loan_term_years * 12  # Months

    # Pag-IBIG rates (simplified)
    if request.loan_type == "pagibig":
        if request.loan_term_years <= 10:
            rate = 0.055 / 12
        elif request.loan_term_years <= 20:
            rate = 0.0625 / 12
        else:
            rate = 0.07 / 12

    down_payment = price * dp_percent
    loan_amount = price - down_payment

    # Monthly amortization formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
    if rate > 0:
        monthly = loan_amount * (rate * (1 + rate)**term) / ((1 + rate)**term - 1)
    else:
        monthly = loan_amount / term

    total_payment = monthly * term
    total_interest = total_payment - loan_amount

    # Philippine closing costs
    dst = price * 0.015  # Documentary Stamp Tax (1.5%)
    transfer_tax = price * 0.005  # Transfer Tax (~0.5%, varies by LGU)
    registration = price * 0.01  # Registration (~1%)
    notarial = price * 0.01  # Notarial (~1-2%)

    total_closing = dst + transfer_tax + registration + notarial

    return LoanCalculationResponse(
        property_price=Decimal(str(price)),
        down_payment=Decimal(str(round(down_payment, 2))),
        loan_amount=Decimal(str(round(loan_amount, 2))),
        monthly_amortization=Decimal(str(round(monthly, 2))),
        total_interest=Decimal(str(round(total_interest, 2))),
        total_payment=Decimal(str(round(total_payment, 2))),
        documentary_stamp_tax=Decimal(str(round(dst, 2))),
        transfer_tax=Decimal(str(round(transfer_tax, 2))),
        registration_fee=Decimal(str(round(registration, 2))),
        notarial_fee=Decimal(str(round(notarial, 2))),
        total_closing_costs=Decimal(str(round(total_closing, 2))),
        grand_total=Decimal(str(round(down_payment + total_payment + total_closing, 2)))
    )
