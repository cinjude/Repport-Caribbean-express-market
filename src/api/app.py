import click
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import HTTPException
from werkzeug.middleware.proxy_fix import ProxyFix

from config import Config
from extensions import db, jwt, migrate
from utils.errors import ApiError
from utils.validation import USERNAME_RE


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": _cors_origins(app)}})

    import models

    register_blueprints(app)
    register_error_handlers(app)
    register_commands(app)

    if not app.testing:
        from admin import setup_admin
        setup_admin(app)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    return app


def _cors_origins(app):
    """'https://a.com, https://b.com' -> ['https://a.com', 'https://b.com']"""
    return [o.strip() for o in app.config["CORS_ORIGINS"].split(",") if o.strip()]


def register_blueprints(app):
    from routes.auth import auth_bp
    from routes.companies import companies_bp
    from routes.counts import counts_bp
    from routes.entries import entries_bp
    from routes.notes import notes_bp
    from routes.overview import overview_bp
    from routes.refunds import refunds_bp
    from routes.register import register_bp
    from routes.transfer_days import transfer_days_bp
    from routes.users import users_bp

    for bp in (auth_bp, users_bp, companies_bp, register_bp, transfer_days_bp,
               entries_bp, refunds_bp, counts_bp, notes_bp, overview_bp):
        app.register_blueprint(bp)


def register_error_handlers(app):

    @app.errorhandler(ApiError)
    def handle_api_error(error):
        db.session.rollback()
        return jsonify(error.to_dict()), error.status

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(error):
        db.session.rollback()
        return jsonify({"msg": "This conflicts with data that already exists."}), 409

    @app.errorhandler(HTTPException)
    def handle_http_error(error):
        # 404, 405... as JSON instead of an HTML page.
        return jsonify({"msg": error.description}), error.code

    @app.errorhandler(Exception)
    def handle_unexpected(error):
        db.session.rollback()
        app.logger.exception(error)
        return jsonify({"msg": "Something went wrong on the server."}), 500

    @jwt.unauthorized_loader
    def missing_token(reason):
        return jsonify({"msg": "Please sign in."}), 401

    @jwt.expired_token_loader
    def expired_token(header, payload):
        return jsonify({"msg": "Your session expired. Please sign in again."}), 401

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return jsonify({"msg": "Please sign in again."}), 401


def register_commands(app):
    from models import Role, User, UserAction, UserEvent, seed_companies

    @app.cli.command("seed-companies")
    def seed_companies_command():
        """Create the 7 transfer companies."""
        seed_companies()
        click.echo("Companies ready.")

    @app.cli.command("create-manager")
    @click.option("--name", prompt=True)
    @click.option("--username", prompt=True)
    @click.password_option()
    def create_manager_command(name, username, password):
        """Create a manager account (use this on the real server)."""
        name = name.strip()
        username = username.strip().lower()

        if not name:
            raise click.ClickException("Name is required.")
        if not USERNAME_RE.match(username):
            raise click.ClickException(
                "Username must be 3-50 characters: lowercase letters, numbers, . _ -")
        if User.query.filter_by(username=username).first():
            raise click.ClickException("That username already exists.")

        user = User(name=name, username=username, role=Role.MANAGER)
        try:
            user.set_password(password)
        except ValueError as error:  # "at least 4 characters"
            raise click.ClickException(str(error))
        db.session.add(user)
        UserEvent.record(user, None, UserAction.CREATED,
                         note=f"{username} as manager (flask create-manager)")
        db.session.commit()
        click.echo(f"Manager {username} created.")


app = create_app()
