from django.apps import AppConfig


class ReceptionsConfig(AppConfig):
    name = 'apps.receptions'

    def ready(self):
        import apps.receptions.signals
