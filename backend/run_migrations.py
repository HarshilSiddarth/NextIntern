from alembic.config import Config
from alembic import command
import os
from app.core.config import settings

here = os.path.dirname(__file__)
config = Config(os.path.join(here, 'alembic.ini'))
config.set_main_option('script_location', os.path.join(here, 'alembic'))
config.set_main_option('sqlalchemy.url', settings.DATABASE_URL)

if __name__ == '__main__':
    command.upgrade(config, 'head')
    print('Migrations applied')
