import type { Metadata } from "next";
import Image from "next/image";
import { AiFillAudio, AiFillBulb, AiFillFileText } from "react-icons/ai";
import { BiCrown } from "react-icons/bi";
import { BsStarFill, BsStarHalf } from "react-icons/bs";
import { RiLeafLine } from "react-icons/ri";
import { AuthProvider, LoginButton } from "../components/auth";
import "./landing.css";

export const metadata: Metadata = {
  title: "Summarist | Read and listen to book summaries",
  description: "Find the core ideas in books you can read or listen to.",
};

export default function Home() {
  return (
    <AuthProvider>
      <div className="summarist-home">
        <nav className="nav" aria-label="Main navigation">
          <div className="nav__wrapper">
            <figure className="nav__img--mask">
              <Image className="nav__img" src="/summarist/logo.png" alt="Summarist" width={495} height={114} />
            </figure>
            <ul className="nav__list--wrapper">
              <li><LoginButton className="nav__list nav__list--login" /></li>
              <li className="nav__list nav__list--mobile"><a href="#features">About</a></li>
              <li className="nav__list nav__list--mobile">Contact</li>
              <li className="nav__list nav__list--mobile">Help</li>
            </ul>
          </div>
        </nav>
        <main>
          <section id="landing">
            <div className="container">
              <div className="row">
                <div className="landing__wrapper">
                  <div className="landing__content">
                    <h1 className="landing__content__title">
                      Gain more knowledge <br className="remove--tablet" />
                      in less time
                    </h1>
                    <div className="landing__content__subtitle">
                      Great summaries for busy people,
                      <br className="remove--tablet" />
                      individuals who barely have time to read,
                      <br className="remove--tablet" />
                      and even people who don’t like to read.
                    </div>
                    <LoginButton className="btn home__cta--btn" />
                  </div>
                  <figure className="landing__image--mask">
                    <Image src="/summarist/landing.png" alt="" width={779} height={740} preload />
                  </figure>
                </div>
              </div>
            </div>
          </section>
          <section id="features">
            <div className="container">
              <div className="row">
                <h2 className="section__title">Understand books in few minutes</h2>
                <div className="features__wrapper">
                  <div className="features">
                    <div className="features__icon">
                      <AiFillFileText aria-hidden="true" />
                    </div>
                    <div className="features__title">Read or listen</div>
                    <div className="features__sub--title">
                      Save time by getting the core ideas from the best books.
                    </div>
                  </div>
                  <div className="features">
                    <div className="features__icon">
                      <AiFillBulb aria-hidden="true" />
                    </div>
                    <div className="features__title">Find your next read</div>
                    <div className="features__sub--title">
                      Explore book lists and personalized recommendations.
                    </div>
                  </div>
                  <div className="features">
                    <div className="features__icon">
                      <AiFillAudio aria-hidden="true" />
                    </div>
                    <div className="features__title">Briefcasts</div>
                    <div className="features__sub--title">
                      Gain valuable insights from briefcasts
                    </div>
                  </div>
                </div>
                <div className="statistics__wrapper">
                  <div className="statistics__content--header">
                    <div className="statistics__heading">Enhance your knowledge</div>
                    <div className="statistics__heading">Achieve greater success</div>
                    <div className="statistics__heading">Improve your health</div>
                    <div className="statistics__heading">
                      Develop better parenting skills
                    </div>
                    <div className="statistics__heading">Increase happiness</div>
                    <div className="statistics__heading">
                      Be the best version of yourself!
                    </div>
                  </div>
                  <div className="statistics__content--details">
                    <div className="statistics__data">
                      <div className="statistics__data--number">93%</div>
                      <div className="statistics__data--title">
                        of Summarist members <b>significantly increase</b> reading
                        frequency.
                      </div>
                    </div>
                    <div className="statistics__data">
                      <div className="statistics__data--number">96%</div>
                      <div className="statistics__data--title">
                        of Summarist members <b>establish better</b> habits.
                      </div>
                    </div>
                    <div className="statistics__data">
                      <div className="statistics__data--number">90%</div>
                      <div className="statistics__data--title">
                        have made <b>significant positive</b> change to their lives.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="statistics__wrapper">
                  <div
                    className="statistics__content--details statistics__content--details-second"
                  >
                    <div className="statistics__data">
                      <div className="statistics__data--number">91%</div>
                      <div className="statistics__data--title">
                        of Summarist members <b>report feeling more productive</b>{" "} after incorporating the service into their daily routine.
                      </div>
                    </div>
                    <div className="statistics__data">
                      <div className="statistics__data--number">94%</div>
                      <div className="statistics__data--title">
                        of Summarist members have <b>noticed an improvement</b> in
                        their overall comprehension and retention of information.
                      </div>
                    </div>
                    <div className="statistics__data">
                      <div className="statistics__data--number">88%</div>
                      <div className="statistics__data--title">
                        of Summarist members <b>feel more informed</b> about current
                        events and industry trends since using the platform.
                      </div>
                    </div>
                  </div>
                  <div
                    className="statistics__content--header statistics__content--header-second"
                  >
                    <div className="statistics__heading">Expand your learning</div>
                    <div className="statistics__heading">Accomplish your goals</div>
                    <div className="statistics__heading">Strengthen your vitality</div>
                    <div className="statistics__heading">Become a better caregiver</div>
                    <div className="statistics__heading">Improve your mood</div>
                    <div className="statistics__heading">Maximize your abilities</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section id="reviews">
            <div className="row">
              <div className="container">
                <h2 className="section__title">What our members say</h2>
                <div className="reviews__wrapper">
                  <div className="review">
                    <div className="review__header">
                      <div className="review__name">Hanna M.</div>
                      <div className="review__stars">
                        <BsStarFill aria-hidden="true" />
                      </div>
                    </div>
                    <div className="review__body">
                      This app has been a <b>game-changer</b> for me! It&apos;s saved me so
                      much time and effort in reading and comprehending books. Highly
                      recommend it to all book lovers.
                    </div>
                  </div>
                  <div className="review">
                    <div className="review__header">
                      <div className="review__name">David B.</div>
                      <div className="review__stars">
                        <BsStarFill aria-hidden="true" />
                      </div>
                    </div>
                    <div className="review__body">
                      I love this app! It provides
                      <b>concise and accurate summaries</b> of books in a way that is
                      easy to understand. It&apos;s also very user-friendly and intuitive.
                    </div>
                  </div>
                  <div className="review">
                    <div className="review__header">
                      <div className="review__name">Nathan S.</div>
                      <div className="review__stars">
                        <BsStarFill aria-hidden="true" />
                      </div>
                    </div>
                    <div className="review__body">
                      This app is a great way to get the main takeaways from a book
                      without having to read the entire thing.
                      <b>The summaries are well-written and informative.</b>
                      Definitely worth downloading.
                    </div>
                  </div>
                  <div className="review">
                    <div className="review__header">
                      <div className="review__name">Ryan R.</div>
                      <div className="review__stars">
                        <BsStarFill aria-hidden="true" />
                      </div>
                    </div>
                    <div className="review__body">
                      If you&apos;re a busy person who
                      <b>loves reading but doesn&apos;t have the time</b> to read every
                      book in full, this app is for you! The summaries are thorough
                      and provide a great overview of the book&apos;s content.
                    </div>
                  </div>
                </div>
                <div className="reviews__btn--wrapper">
                  <LoginButton className="btn home__cta--btn" />
                </div>
              </div>
            </div>
          </section>
          <section id="numbers">
            <div className="container">
              <div className="row">
                <h2 className="section__title">Start growing with Summarist now</h2>
                <div className="numbers__wrapper">
                  <div className="numbers">
                    <div className="numbers__icon">
                      <BiCrown aria-hidden="true" />
                    </div>
                    <div className="numbers__title">3 Million</div>
                    <div className="numbers__sub--title">Downloads on all platforms</div>
                  </div>
                  <div className="numbers">
                    <div className="numbers__icon numbers__star--icon">
                      <BsStarFill aria-hidden="true" />
                      <BsStarHalf aria-hidden="true" />
                    </div>
                    <div className="numbers__title">4.5 Stars</div>
                    <div className="numbers__sub--title">
                      Average ratings on iOS and Google Play
                    </div>
                  </div>
                  <div className="numbers">
                    <div className="numbers__icon">
                      <RiLeafLine aria-hidden="true" />
                    </div>
                    <div className="numbers__title">97%</div>
                    <div className="numbers__sub--title">
                      Of Summarist members create a better reading habit
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
        <footer id="footer">
          <div className="container">
            <div className="row">
              <div className="footer__top--wrapper">
                <div className="footer__block">
                  <div className="footer__link--title">Actions</div>
                  <div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Summarist Magazine</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Cancel Subscription</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Help</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Contact us</span>
                    </div>
                  </div>
                </div>
                <div className="footer__block">
                  <div className="footer__link--title">Useful Links</div>
                  <div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Pricing</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Summarist Business</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Gift Cards</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Authors &amp; Publishers</span>
                    </div>
                  </div>
                </div>
                <div className="footer__block">
                  <div className="footer__link--title">Company</div>
                  <div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">About</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Careers</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Partners</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Code of Conduct</span>
                    </div>
                  </div>
                </div>
                <div className="footer__block">
                  <div className="footer__link--title">Other</div>
                  <div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Sitemap</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Legal Notice</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Terms of Service</span>
                    </div>
                    <div className="footer__link--wrapper">
                      <span className="footer__link">Privacy Policies</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="footer__copyright--wrapper">
                <div className="footer__copyright">
                  Copyright &copy; 2023 Summarist.
                </div>
              </div>
            </div>
          </div>
        </footer>
    
      </div>
    </AuthProvider>
  );
}
