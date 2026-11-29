pipeline {
    agent any

    options {
        timeout(time: 60, unit: 'MINUTES')
        timestamps()
        skipDefaultCheckout(false)
    }

    environment {
        CI = 'true'
    }

    stages {
        stage('Install dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Install Playwright browsers') {
            steps {
                sh '''
                    if [ "$(id -u)" -eq 0 ]; then
                        npx playwright install --with-deps chromium
                    elif command -v sudo >/dev/null 2>&1 && sudo -n true >/dev/null 2>&1; then
                        npx playwright install --with-deps chromium
                    else
                        echo "Jenkins agent has no passwordless sudo; installing browser only."
                        npx playwright install chromium
                    fi
                '''
            }
        }

        stage('Run Playwright tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'playwright-app-url', variable: 'APP_URL'),
                    string(credentialsId: 'playwright-username-led', variable: 'USERNAME_LED'),
                    string(credentialsId: 'playwright-otp', variable: 'OTP')
                ]) {
                    sh '''
                        test -n "$APP_URL" || { echo "Missing Jenkins credential: playwright-app-url" >&2; exit 1; }
                        test -n "$USERNAME_LED" || { echo "Missing Jenkins credential: playwright-username-led" >&2; exit 1; }
                        test -n "$OTP" || { echo "Missing Jenkins credential: playwright-otp" >&2; exit 1; }
                        npm run test:ci
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'npm run allure:ci || true'
            archiveArtifacts artifacts: 'playwright-report/**, allure-report/**, allure-results/**',
                allowEmptyArchive: true,
                fingerprint: false
        }
    }
}
