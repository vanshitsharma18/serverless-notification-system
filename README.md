# University Notification Broadcast System (AWS)

A serverless web app to compose and broadcast university-wide notifications using AWS managed services. The stack uses:

- Amazon API Gateway (HTTP API) to expose a secure POST endpoint
- AWS Lambda (Python) to process requests
- Amazon SNS to fan-out notifications to subscribers
- Amazon DynamoDB to persist a history of broadcasts
- Static frontend (HTML/CSS/JS) to compose and send messages

This README documents what was built, why, and exact steps to reproduce the setup end-to-end.

---

## Architecture

```
[Browser UI]
  index.html + script.js
       |
       | HTTPS POST /broadcast (JSON)
       v
[Amazon API Gateway (HTTP API)] --(Lambda proxy integration)--> [AWS Lambda: lambda_fn.py]
                                                                  |           |
                                                                  |           +--> [Amazon DynamoDB]
                                                                  |                 Table: BroadcastMessages
                                                                  |
                                                                  +--> [Amazon SNS]
                                                                        Topic: <YourTopic>
```

- Frontend submits a JSON payload to API Gateway.
- API Gateway invokes the Lambda with the raw event (proxy integration).
- Lambda validates input, publishes to SNS, and stores an item in DynamoDB.
- Lambda returns a JSON response with CORS headers for browser usage.

---

## Project structure

```
index.html         # Notification Center UI (compose, history, analytics shell)
lambda_fn.py       # Lambda handler (Python + boto3): publish to SNS, save to DynamoDB
script.js          # Frontend logic that POSTs to API Gateway endpoint
styles.css         # Main styles used by index.html
styles_new.css     # Alternate/experimental styles (not referenced by index.html)
```

Important notes from the code:
- `lambda_fn.py` expects a DynamoDB table named `BroadcastMessages` with partition key `MessageID` (String).
- `lambda_fn.py` publishes to the SNS topic set in `SNS_TOPIC_ARN` constant (you will replace it with your ARN).
- `script.js` must be updated with your API Gateway invoke URL in `apiUrl`.

---

## What was implemented (step-by-step)

1) Designed the web UI to compose notifications
- Built a responsive UI (`index.html`, `styles.css`) with fields to enter title and message, and a basic activity list.
- Implemented client-side validation and UX feedback in `script.js` (alerts, activity log, and character counters).

2) Implemented the serverless backend (Lambda)
- Wrote `lambda_fn.py` using boto3 to:
  - Parse event body JSON (expects `{ "message": "..." }`).
  - Validate the `message` field; return 400 if missing.
  - Publish the message to the configured SNS topic.
  - Put an item into DynamoDB with a new UUID, message content, and UTC timestamp.
  - Return JSON responses with CORS headers for browser use.

3) Provisioned the data layer (DynamoDB)
- Created a DynamoDB table named `BroadcastMessages` with:
  - Partition key: `MessageID` (String)
  - On-demand capacity (or provisioned per budget)

4) Provisioned the messaging layer (SNS)
- Created an SNS topic (e.g., `university-broadcasts`).
- Subscribed channels as needed (email, SMS, mobile push via platform endpoints, SQS, HTTP/S webhooks, etc.).

5) Exposed an HTTPS API (API Gateway)
- Created an HTTP API in API Gateway with a `POST /broadcast` route.
- Integrated the route with the Lambda function (proxy integration).
- Enabled CORS on the API (allow `POST` and `OPTIONS`, allow `Content-Type`, set `Access-Control-Allow-Origin`).

6) Secured execution with IAM (least privilege)
- Created an IAM role for Lambda with the following permissions:
  - `sns:Publish` to the specific topic ARN only.
  - `dynamodb:PutItem` on the `BroadcastMessages` table.
  - `logs:CreateLogGroup`, `logs:CreateLogStream`, `logs:PutLogEvents` for CloudWatch.

7) Wired up the frontend to the backend
- Deployed the API Gateway stage and copied the Invoke URL.
- Set `const apiUrl = 'https://<api-id>.execute-api.<region>.amazonaws.com/<stage>/broadcast'` in `script.js`.
- Opened `index.html` locally and sent test messages.

8) Validated end-to-end
- Verified SNS deliveries (via email/SMS/subscriber endpoints).
- Checked DynamoDB table for new items per message.
- Tail-checked Lambda logs in CloudWatch for errors and timings.

---

## Prerequisites

- AWS account with permissions to create: SNS topics, DynamoDB tables, Lambda functions, API Gateway.
- AWS CLI configured locally with credentials and default region.
- Python 3.9+ runtime available for Lambda packaging (Lambda supports multiple versions; adjust as needed).

Optional tooling:
- Postman or curl for API testing.
- A static server or local file access to open `index.html`.

---

## Detailed setup guide (reproducible)

The steps below show how to create each AWS resource and deploy the Lambda. Names and regions can be adjusted.

### 1) Create the DynamoDB table

- Table name: `BroadcastMessages`
- Partition key: `MessageID` (String)
- Capacity: On-demand (recommended to start)

Optional (AWS CLI):

```sh
aws dynamodb create-table \
  --table-name BroadcastMessages \
  --attribute-definitions AttributeName=MessageID,AttributeType=S \
  --key-schema AttributeName=MessageID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### 2) Create the SNS topic

- Topic name: your choice (e.g., `university-broadcasts`).
- Note the Topic ARN; you will paste this into `lambda_fn.py`.
- Add subscriptions (email, SMS, SQS, HTTPS, etc.). Confirm if needed.

Optional (AWS CLI):

```sh
aws sns create-topic --name university-broadcasts
# Output includes TopicArn, e.g., arn:aws:sns:us-east-1:123456789012:university-broadcasts
```

### 3) Author the Lambda function

- Runtime: Python 3.11 (or 3.10/3.9 as preferred)
- Handler: `lambda_fn.lambda_handler`
- Code: use `lambda_fn.py` from this repo. Replace `SNS_TOPIC_ARN` with your topic ARN.

Tip: You can store the topic ARN in an environment variable instead of hard-coding.

```python
import os
SNS_TOPIC_ARN = os.environ['SNS_TOPIC_ARN']
```

### 4) IAM role for Lambda (least privilege)

Create a role with trust policy for Lambda, and attach an inline policy like:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Action": ["sns:Publish"],
      "Resource": "arn:aws:sns:<region>:<accountId>:<topic-name>"
    },
    {
      "Effect": "Allow",
      "Action": ["dynamodb:PutItem"],
      "Resource": "arn:aws:dynamodb:<region>:<accountId>:table/BroadcastMessages"
    }
  ]
}
```

### 5) Create API Gateway (HTTP API) and integrate Lambda

- Create an HTTP API.
- Add a route: `POST /broadcast`.
- Integration: Lambda proxy to your function.
- Enable CORS on the API (allow `POST` and `OPTIONS`, header `Content-Type`, and your site’s origin). Since the Lambda also returns permissive CORS headers, ensure API-level CORS doesn’t conflict.
- Deploy to a stage (e.g., `prod`).
- Copy the Invoke URL.

### 6) Configure the frontend

Edit `script.js` and set `apiUrl`:

```javascript
// Replace this with your actual API Gateway URL
const apiUrl = 'https://<api-id>.execute-api.<region>.amazonaws.com/<stage>/broadcast';
```

Open `index.html` in your browser (or serve it via a simple static server) and test sending a message.

Note: The Lambda currently only reads `message` from the request body. The optional `title` sent from the UI is not stored/published by the Lambda in this version.

---

## Request/Response contract

- Endpoint: `POST /broadcast`
- Headers: `Content-Type: application/json`
- Request body:

```json
{
  "message": "Final exams postponed to next week.",
  "title": "Exams Update (optional)"
}
```

- Success response: `200 OK`

```json
{ "message": "Message sent successfully" }
```

- Error responses:
  - `400 Bad Request` if `message` is missing.
  - `500 Internal Server Error` if publish or write fails.

CORS: Lambda responses include headers for `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: Content-Type`, `Access-Control-Allow-Methods: OPTIONS,POST`.

---

## Test the API (curl)

```sh
curl -i -X POST "$API_URL/broadcast" \
  -H "Content-Type: application/json" \
  -d '{"message":"Test broadcast from curl"}'
```

Replace `$API_URL` with your API Gateway invoke URL (without the trailing path if you included `/broadcast` above).

---

## Monitoring and troubleshooting

- CloudWatch Logs: Check the Lambda log group for stack traces and timings.
- DynamoDB: Verify items are inserted for each message (attributes: `MessageID`, `Message`, `Timestamp`).
- SNS: Confirm delivery to subscribers; re-confirm email subscriptions if messages aren’t received.
- CORS: If the browser blocks the request, ensure API Gateway CORS is enabled for `POST` and preflight `OPTIONS` and that the Lambda returns CORS headers (already present in `lambda_fn.py`).

---

## Security considerations

- Principle of least privilege for the Lambda role (restrict to the single topic/table ARNs).
- Consider adding authentication on the API (e.g., API key, Amazon Cognito, IAM authorization, or Lambda authorizer) to prevent unauthorized broadcasts.
- Validate and sanitize input; consider message size limits to control costs and prevent abuse.
- For email/SMS, be mindful of regional SMS regulations and SES/SNS sandbox limits.

---

## Cost notes (approximate)

- DynamoDB on-demand: charges per request.
- SNS: per message and delivery channel (SMS/email costs differ by region).
- Lambda: per invocation and duration (very low for simple publishes).
- API Gateway: per million requests.

Start with low-volume testing and set CloudWatch alarms/budgets.

---

## Future improvements

- Store and publish `title` and priority levels; support message templates.
- Add scheduling via Amazon EventBridge (delayed or cron broadcasts).
- Add a read endpoint to query history from DynamoDB for the UI.
- Multi-channel routing rules (email vs SMS vs push by audience segment).
- Admin authentication and audit logging.

---

## Attribution and license

This project is a minimal, educational example for university broadcast notifications using AWS serverless services. Replace ARNs, region, and policies with your own values before production use.
