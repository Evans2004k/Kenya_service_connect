import base64
from datetime import datetime
from zoneinfo import ZoneInfo

import requests

from requests.auth import HTTPBasicAuth
from django.conf import settings


def get_access_token():
    """
    Generate a Safaricom Daraja OAuth access token.
    """

    url = (
        f"{settings.SAFARICOM_BASE_URL}"
        "/oauth/v1/generate?grant_type=client_credentials"
    )

    try:
        response = requests.get(
            url,
            auth=HTTPBasicAuth(
                settings.SAFARICOM_CONSUMER_KEY,
                settings.SAFARICOM_CONSUMER_SECRET
            ),
            timeout=30
        )

        response.raise_for_status()

        data = response.json()

        access_token = data.get("access_token")

        if not access_token:
            raise Exception("Daraja did not return an access token.")

        return access_token

    except requests.exceptions.RequestException as error:
        raise Exception(
            f"Daraja authentication failed: {error}"
        ) from error



import base64
from datetime import datetime
from zoneinfo import ZoneInfo


def normalize_phone_number(phone_number):
    """
    Convert Kenyan phone numbers to 254XXXXXXXXX format.
    """

    phone = "".join(
        character for character in str(phone_number)
        if character.isdigit()
    )

    if phone.startswith("0") and len(phone) == 10:
        phone = "254" + phone[1:]

    elif phone.startswith("7") or phone.startswith("1"):
        if len(phone) == 9:
            phone = "254" + phone

    if len(phone) != 12 or not phone.startswith("254"):
        raise ValueError("Enter a valid Kenyan M-Pesa phone number.")

    return phone


def initiate_stk_push(payment, callback_url):
    """
    Initiate an M-Pesa STK Push for a saved MpesaPayment.
    """

    phone_number = normalize_phone_number(
        payment.phone_number
    )

    shortcode = settings.SAFARICOM_SHORTCODE
    passkey = settings.SAFARICOM_PASSKEY

    if not shortcode or not passkey:
        raise ValueError("Daraja shortcode or passkey is missing.")

    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    access_token = get_access_token()

    url = (
        f"{settings.SAFARICOM_BASE_URL}"
        "/mpesa/stkpush/v1/processrequest"
    )

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(payment.amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": callback_url,
        "AccountReference": "KenyaConnect",
        "TransactionDesc": "ProviderSub"
    }

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    try:
        response = requests.post(
            url,
            json=payload,
            headers=headers,
            timeout=30
        )

        response.raise_for_status()

        result = response.json()

        if result.get("ResponseCode") != "0":
            raise Exception(
                result.get(
                    "ResponseDescription",
                    "STK Push request was rejected."
                )
            )

        payment.phone_number = phone_number

        payment.merchant_request_id = result.get(
            "MerchantRequestID"
        )

        payment.checkout_request_id = result.get(
            "CheckoutRequestID"
        )

        payment.result_description = result.get(
            "ResponseDescription"
        )

        payment.save()

        return result

    except requests.exceptions.RequestException as error:
        payment.result_description = str(error)
        payment.save(update_fields=["result_description", "updated_at"])

        raise Exception(
            f"STK Push request failed: {error}"
        ) from error





def query_stk_push(payment):
    """
    Query Safaricom for the status of an existing STK Push.
    This function does not activate a subscription.
    """

    checkout_request_id = payment.checkout_request_id

    if not checkout_request_id:
        raise ValueError(
            "This payment has no CheckoutRequestID."
        )

    shortcode = settings.SAFARICOM_SHORTCODE
    passkey = settings.SAFARICOM_PASSKEY

    if not shortcode or not passkey:
        raise ValueError(
            "Daraja shortcode or passkey is missing."
        )

    # Generate the current Nairobi timestamp.
    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    # Generate the STK Query password.
    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    # Generate an OAuth access token.
    access_token = get_access_token()

    url = (
        f"{settings.SAFARICOM_BASE_URL}"
        "/mpesa/stkpushquery/v1/query"
    )

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id
    }

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    try:
        response = requests.post(
            url,
            json=payload,
            headers=headers,
            timeout=30
        )

        response.raise_for_status()

        result = response.json()

        # Ensure Safaricom returned the requested transaction ID.
        returned_checkout_id = result.get("CheckoutRequestID")

        if (
            returned_checkout_id
            and returned_checkout_id != checkout_request_id
        ):
            raise ValueError(
                "Safaricom returned a different CheckoutRequestID."
            )

        return result

    except requests.exceptions.RequestException as error:
        raise Exception(
            f"STK Push Query failed: {error}"
        ) from error
