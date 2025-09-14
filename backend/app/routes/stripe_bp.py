from flask import Blueprint, request, jsonify
from flask_restful import Api, Resource
from flask_cors import CORS
import stripe
import os

stripe.api_key = os.getenv("STRIPE_SECRET_KEY")  # load from env

stripe_bp = Blueprint('stripe', __name__)
CORS(stripe_bp, resources={r"/*": {"origins": "*"}})  # Enable CORS for this blueprint
api = Api(stripe_bp)

class CreateCheckoutSession(Resource):
    def post(self):
        try:
            data = request.get_json()
            success_url = data.get('success_url')
            cancel_url = data.get('cancel_url')
            amount = data.get('amount')

            session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[{
                    'price_data': {
                        'currency': 'gbp',
                        'product_data': {
                            'name': 'Auction Item',
                        },
                        'unit_amount': amount,
                    },
                    'quantity': 1,
                }],
                mode='payment',
                success_url=success_url,
                cancel_url=cancel_url,
            )
            return jsonify({'id': session.id})
        except Exception as e:
            return jsonify(error=str(e)), 403

api.add_resource(CreateCheckoutSession, '/create-checkout-session')
