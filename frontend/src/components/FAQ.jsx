
import React from 'react';

function FAQ() {

  const questions = [
    {
      question: 'What is Kenya Connect?',
      answer:
        'Kenya Connect is a platform that connects consumers with local service providers across Kenya.'
    },
    {
      question: 'How do I find a service provider?',
      answer:
        'Browse service categories or use the search section to discover providers in your location.'
    },
    {
      question: 'Is consumer registration free?',
      answer:
        'Consumers can create accounts and browse service providers without a registration fee.'
    },
    {
      question: 'How can I register as a service provider?',
      answer:
        'Use the Become a Provider option to access the provider registration process.'
    },
    {
      question: 'How much does provider registration cost?',
      answer:
        'The planned provider subscription is KSh 300 per month.'
    },
    {
      question: 'How do I contact a provider?',
      answer:
        'Open the provider profile and use the available contact information.'
    }
  ];

  return (
    <section className="py-5" id="faq">

      <div className="container">

        <div className="text-center mb-5">
          <h2 className="fw-bold">Frequently Asked Questions</h2>
          <p className="text-muted">
            Find answers to common questions about Kenya Connect.
          </p>
        </div>

        <div className="accordion" id="faqAccordion">

          {questions.map((item, index) => (
            <div className="accordion-item" key={index}>

              <h2 className="accordion-header">

                <button
                  className={`accordion-button ${index !== 0 ? 'collapsed' : ''}`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target={`#faq${index}`}
                  aria-expanded={index === 0}
                  aria-controls={`faq${index}`}
                >
                  {item.question}
                </button>

              </h2>

              <div
                id={`faq${index}`}
                className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                data-bs-parent="#faqAccordion"
              >

                <div className="accordion-body">
                  {item.answer}
                </div>

              </div>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default FAQ;