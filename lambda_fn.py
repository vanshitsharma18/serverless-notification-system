import boto3
import uuid
import json
from datetime import datetime

sns = boto3.client('sns')
dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('BroadcastMessages')

SNS_TOPIC_ARN = 'ENTER_YOUR_SNS_TOPIC_ARN_HERE'

def lambda_handler(event, context):
    try:    
        body = json.loads(event['body'])
        message = body.get('message')

        if not message:
            return {
                'statusCode': 400,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type',
                    'Access-Control-Allow-Methods': 'OPTIONS,POST'
                },
                'body': json.dumps({'error': 'Message is required'})
            }

        # Send message to SNS
        sns.publish(
            TopicArn=SNS_TOPIC_ARN,
            Message=message,
            Subject='Broadcast Notification'
        )

        # Save to DynamoDB
        table.put_item(Item={
            'MessageID': str(uuid.uuid4()),
            'Message': message,
            'Timestamp': datetime.utcnow().isoformat()
        })

        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST'
            },
            'body': json.dumps({'message': 'Message sent successfully'})
        }

    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST'
            },
            'body': json.dumps({'error': str(e)})
        }
