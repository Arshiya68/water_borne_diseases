import os
from twilio.rest import Client


def send_alert_sms(message: str):
    account_sid = os.getenv('TWILIO_ACCOUNT_SID')
    auth_token = os.getenv('TWILIO_AUTH_TOKEN')
    from_number = os.getenv('TWILIO_FROM_NUMBER')
    target_number = os.getenv('ALERT_PHONE_NUMBER')

    if not (account_sid and auth_token and from_number and target_number):
        print('Twilio environment variables not configured. Skipping SMS send.')
        print('Alert message:', message)
        return False

    client = Client(account_sid, auth_token)
    message_data = client.messages.create(
        body=message,
        from_=from_number,
        to=target_number,
    )
    print('SMS sent:', message_data.sid)
    return True
