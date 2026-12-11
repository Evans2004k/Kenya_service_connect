
import React, { useEffect, useState, useRef } from "react";
import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function ProviderSubscription() {

  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentId, setPaymentId] = useState(null);

  const [paymentStatus, setPaymentStatus] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState("");

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [receiptNumber, setReceiptNumber] = useState("");
  const [pollAttempts, setPollAttempts] = useState(0);
  const checkingRef = useRef(false);

  const links = [
    { label: "Overview", path: "/provider-dashboard" },
    { label: "My Business", path: "/provider-dashboard/business" },
    { label: "My Services", path: "/provider-dashboard/services" },
    { label: "Customer Requests", path: "/provider-dashboard/requests" },
    { label: "Reviews & Ratings", path: "/provider-dashboard/reviews" },
    { label: "Subscriptions", path: "/provider-dashboard/subscriptions" },
    { label: "Settings", path: "/provider-dashboard/settings" }
  ];

  // Initiate M-PESA payment
  const initiatePayment = async (e) => {

    e.preventDefault();

    setError("");
    setMessage("");
    setReceiptNumber("");
    setPaymentId(null);
    setPaymentStatus("");
    setSubscriptionStatus("");
    setPollAttempts(0);

    if (!phoneNumber.trim()) {
      setError("Please enter your M-PESA phone number.");
      return;
    }

    try {

      setLoading(true);

      const response = await API.post(
        "subscriptions/initiate/",
        {
          phone_number: phoneNumber.trim()
        }
      );

      setPaymentId(response.data.payment_id);
      setPaymentStatus("pending");

      setMessage(
        response.data.message ||
        "Payment request sent. Complete the M-PESA prompt."
      );

    } catch (err) {

      console.error("M-PESA initiation error:", err);

      setError(
        err.response?.data?.error ||
        "Unable to initiate payment. Please try again."
      );

      // A 502 response may mean initiation was ambiguous.
      // Preserve the payment ID if the backend returned one.
      if (err.response?.data?.payment_id) {
        setPaymentId(err.response.data.payment_id);
        setPaymentStatus("pending");
        setMessage(
          "Payment initiation could not be confirmed. Check its status before retrying."
        );
      }

    } finally {

      setLoading(false);

    }
  };

  // Check payment status
 const checkPaymentStatus = async (id = paymentId) => {

  if (!id || checkingRef.current) return;

  checkingRef.current = true;

  try {

    setChecking(true);
    setError("");

    const response = await API.get(
      `subscriptions/payments/${id}/status/`
    );

    const data = response.data;

    setPaymentStatus(data.payment_status || "pending");

    setSubscriptionStatus(
      data.subscription_status || ""
    );

    setReceiptNumber(
      data.receipt_number || ""
    );

    if (data.payment_status === "success") {

      setMessage(
        "Payment confirmed! Your subscription is active."
      );

    } else if (data.payment_status === "failed") {

      setMessage(
        "Payment failed. Your subscription has not been activated."
      );

    } else if (data.payment_status === "cancelled") {

      setMessage(
        "Payment was cancelled. Please initiate a new payment if needed."
      );

    } else {

      setMessage(
        data.message ||
        "Payment is still being processed. Please wait."
      );

    }

  } catch (err) {

    console.error("Payment status error:", err);

    setError(
      err.response?.data?.error ||
      "Unable to retrieve payment status. Please try again."
    );

  } finally {

    checkingRef.current = false;
    setChecking(false);

  }
};

  // Automatically check pending payment every 5 seconds.
  // Stop automatic polling after 2 minutes.
  useEffect(() => {

    if (!paymentId || paymentStatus !== "pending") {
      return;
    }

    if (pollAttempts >= 24) {
      return;
    }

    const timer = setTimeout(async () => {

      await checkPaymentStatus(paymentId);

      setPollAttempts((previous) => previous + 1);

    }, 5000);

    return () => clearTimeout(timer);

  }, [paymentId, paymentStatus, pollAttempts]);

  const getStatusBadge = () => {

    if (paymentStatus === "success") {
      return "bg-success";
    }

    if (
      paymentStatus === "failed" ||
      paymentStatus === "cancelled"
    ) {
      return "bg-danger";
    }

    if (paymentStatus === "pending") {
      return "bg-warning text-dark";
    }

    return "bg-secondary";
  };

  return (

    <DashboardLayout
      title="Provider Subscription"
      links={links}
    >

      <div className="dashboard-welcome">

        <h2>Manage Your Subscription</h2>

        <p>
          Maintain your KenyaConnect business listing
          through a monthly provider subscription.
        </p>

      </div>

      {/* SUBSCRIPTION PLAN */}

      <div className="dashboard-panel">

        <h2>Monthly Provider Subscription</h2>

        <h1 className="text-primary">
          KSh 300
        </h1>

        <p>
          Subscription duration: 30 days.
        </p>

        <p>
          Payment method: M-PESA STK Push.
        </p>

        <p>
          Your subscription is activated only after
          successful payment verification.
        </p>

      </div>

      {/* PAYMENT FORM */}

      <div className="dashboard-panel">

        <h2>Make Subscription Payment</h2>

        <form onSubmit={initiatePayment}>

          <div className="mb-3">

            <label
              htmlFor="phoneNumber"
              className="form-label"
            >
              M-PESA Phone Number
            </label>

            <input
              type="tel"
              id="phoneNumber"
              className="form-control"
              placeholder="e.g. 0712345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              disabled={loading || paymentStatus === "pending"}
            />

            <small className="text-muted">
              Enter your registered Safaricom M-PESA number.
            </small>

          </div>

          <button
            type="submit"
            className="btn btn-success"
            disabled={loading || paymentStatus === "pending"}
          >

            {loading
              ? "Sending STK Push..."
              : "Pay KSh 300 via M-PESA"
            }

          </button>

        </form>

      </div>

      {/* ERROR MESSAGE */}

      {error && (

        <div className="alert alert-danger mt-3">

          {error}

        </div>

      )}

      {/* PAYMENT FEEDBACK */}

      {message && (

        <div className="dashboard-panel mt-3">

          <h3>Payment Information</h3>

          <p>{message}</p>

          {paymentId && (

            <p>
              <strong>Payment ID:</strong> {paymentId}
            </p>

          )}

          {paymentStatus && (

            <p>
              <strong>Payment Status:</strong>{" "}
              <span className={`badge ${getStatusBadge()}`}>
                {paymentStatus.toUpperCase()}
              </span>
            </p>

          )}

          {subscriptionStatus && (

            <p>
              <strong>Subscription Status:</strong>{" "}
              {subscriptionStatus.toUpperCase()}
            </p>

          )}

          {receiptNumber && (

            <p>
              <strong>M-PESA Receipt:</strong>{" "}
              {receiptNumber}
            </p>

          )}

          {paymentStatus === "pending" && (

            <div>

              <p className="text-muted">
                Waiting for payment confirmation...
              </p>

              <button
                type="button"
                className="btn btn-dark"
                onClick={() => checkPaymentStatus()}
                disabled={checking}
              >
                {checking
                  ? "Checking..."
                  : "Check Payment Status"
                }
              </button>

              {pollAttempts >= 24 && (

                <p className="text-warning mt-2">
                  Automatic checking has stopped.
                  You can check manually.
                </p>

              )}

            </div>

          )}

          {(paymentStatus === "failed" ||
            paymentStatus === "cancelled") && (

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setPaymentId(null);
                setPaymentStatus("");
                setSubscriptionStatus("");
                setMessage("");
                setError("");
                setPollAttempts(0);
              }}
            >
              Try Another Payment
            </button>

          )}

        </div>

      )}

      {/* SUBSCRIPTION INFORMATION */}

      <div className="dashboard-panel mt-3">

        <h2>Subscription Information</h2>

        <p>
          <strong>Monthly Fee:</strong> KSh 300
        </p>

        <p>
          <strong>Subscription Period:</strong> 30 days
        </p>

        <p>
          <strong>Payment Method:</strong> M-PESA
        </p>

        <p>
          <strong>Renewal:</strong> Manual monthly renewal
        </p>

        <p>
          Each successful renewal extends your subscription
          according to the existing expiry date.
        </p>

      </div>

    </DashboardLayout>

  );

}

export default ProviderSubscription;
