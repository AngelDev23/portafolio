import Link from "next/link";
import Image from "next/image";
import { FaMoneyBillWaveAlt, FaUsers } from "react-icons/fa";
import { AiFillFileText, AiOutlineUserAdd } from "react-icons/ai";
import {
  BsCloudDownload,
  BsFolder2Open,
  BsCardChecklist,
  BsCart3,
} from "react-icons/bs";
import { BiCoin, BiDonateHeart } from "react-icons/bi";
import { IoSpeedometerSharp } from "react-icons/io5";

const Home = () => {
  return (
    <div className="flex flex-col bg-gradient-to-r from-default to-default-300 select-none">
      <div className="flex flex-col">
        <div className="flex flex-col justify-center items-center min-h-screen mt-20 stmd:mt-3 mb-10 px-8">
          <Image
            className="my-6"
            src="/svgs/illustration1.svg"
            alt=""
            width={280}
            height={280}
          />
          <h3 className="text-3xl font-bold uppercase text-center">
            Fast and secure file hosting service
          </h3>
          <div className="flex flex-wrap justify-center items-center gap-6 mt-6">
            <div className="flex flex-col items-center w-[198px] px-10 py-6 bg-white bg-opacity-50 hover:scale-110 rounded-md shadow-md duration-300">
              <div className="flex flex-col items-center space-y-3">
                <BsCloudDownload size={40} />
                <span className="text-lg uppercase">Downloads</span>
              </div>
              <span className="text-lg -mt-[0.3rem]">10,582,231</span>
            </div>
            <div className="flex flex-col items-center w-[198px] px-10 py-6 bg-white bg-opacity-50 hover:scale-110 rounded-md shadow-md duration-300">
              <div className="flex flex-col items-center space-y-3">
                <BsFolder2Open size={40} />
                <span className="text-lg uppercase">Files</span>
              </div>
              <span className="text-lg -mt-[0.3rem]">13,348,821</span>
            </div>
            <div className="flex flex-col items-center w-[198px] px-10 py-6 bg-white bg-opacity-50 hover:scale-110 rounded-md shadow-md duration-300">
              <div className="flex flex-col items-center space-y-3">
                <BsCardChecklist size={40} />
                <span className="text-lg uppercase">Users</span>
              </div>
              <span className="text-lg -mt-[0.3rem]">23,281,582</span>
            </div>
          </div>
        </div>
        <div className="relative w-full h-[100px] mt-6">
          <Image src="/svgs/wavesseparator1.svg" alt="" fill />
        </div>
      </div>
      <div
        id="plans"
        className="flex flex-col items-center space-y-14 px-8 py-4 bg-white"
      >
        <h3 className="text-3xl font-bold uppercase">Plans</h3>
        <div className="flex flex-wrap justify-center items-center gap-10 lmd:gap-8">
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Basic</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>5GB of space</li>
                <li>Tier I support priority</li>
                <li>Antivirus protection</li>
                <li className="line-through">Files with password</li>
                <li className="line-through">Files with custom icons</li>
                <li className="line-through">Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg uppercase">Free</span>
                <span className="text-xs -mt-1">Forever</span>
              </div>
              <Link className="button" href="/register">
                <AiOutlineUserAdd size={20} />
                <span className="text-sm font-bold uppercase">Register</span>
              </Link>
            </div>
          </div>
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Pro</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>500GB of space</li>
                <li>Tier II support priority</li>
                <li>Antivirus protection</li>
                <li>Files with password</li>
                <li>Files with custom icons</li>
                <li>Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg">$5 USD</span>
                <span className="text-xs -mt-1">Billed Monthly</span>
              </div>
              <Link
                className="button"
                href="https://www.buymeacoffee.com/altfastdonate"
                target="_blank"
              >
                <BsCart3 size={20} />
                <span className="text-sm font-bold uppercase">Buy</span>
              </Link>
            </div>
          </div>
          <div className="flex flex-col items-center space-y-4 w-full smx:w-[260px] px-4 py-6 bg-default-100 bg-opacity-30 hover:scale-110 rounded-md shadow-md duration-300">
            <div className="flex flex-col items-center space-y-3">
              <h4 className="text-xl font-bold uppercase">Enterprise</h4>
              <ul className="flex flex-col items-center space-y-1">
                <li>1TB of space</li>
                <li>Tier III support priority</li>
                <li>Antivirus protection</li>
                <li>Files with password</li>
                <li>Files with custom icons</li>
                <li>Folder links</li>
              </ul>
            </div>
            <div className="flex flex-col items-center space-y-[0.35rem]">
              <div className="flex flex-col items-center">
                <span className="text-lg">$150 USD</span>
                <span className="text-xs -mt-1">Billed Monthly</span>
              </div>
              <Link
                className="button"
                href="https://www.buymeacoffee.com/altfastdonate"
                target="_blank"
              >
                <BsCart3 size={20} />
                <span className="text-sm font-bold uppercase">Buy</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div className="relative w-full h-[100px] mb-6">
        <Image src="/svgs/curveseparator1.svg" alt="" fill />
      </div>
      <div id="earn" className="flex flex-col space-y-16 mt-24 mb-24 px-8 py-4">
        <h3 className="text-3xl font-bold uppercase text-center">Earn</h3>
        <div className="flex flex-col lgmd:flex-row justify-center items-center space-y-10 lgmd:space-x-20 lgmd:space-y-0">
          <Image
            src="/svgs/illustration2.svg"
            alt=""
            width={300}
            height={300}
          />
          <div className="flex flex-col px-6 ms:px-10 py-6 bg-white bg-opacity-50 hover:scale-105 rounded-md shadow-md duration-300">
            <h3 className="text-lg font-bold uppercase text-center">
              Work with us and get earns!
            </h3>
            <div className="flex flex-col space-y-3 mt-2 text-center">
              <p>
                You can work with us by uploading your
                <br />
                files and by sharing them we will give you
                <br />
                earnings for each download
              </p>
              <p>
                We have several payment methods
                <br />
                to meet all your needs and a support
                <br />
                team ready to help you with
                <br />
                whatever you need
              </p>
            </div>
            <Link className="button mt-4" href="/register">
              <BiCoin size={20} />
              <span className="text-sm font-bold uppercase">Start now</span>
            </Link>
          </div>
        </div>
      </div>
      <div className="relative w-full h-[100px] mt-6">
        <Image
          className="rotate-180"
          src="/svgs/curveseparator2.svg"
          alt=""
          fill
        />
      </div>
      <div
        id="faq"
        className="flex flex-col items-center space-y-14 -mt-[1px] px-8 pt-4 pb-8 bg-white"
      >
        <h3 className="text-3xl font-bold uppercase">FAQ</h3>
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col tm:flex-row items-center space-y-4 tm:space-x-6 tm:space-y-0 px-6 py-4 bg-default-100 bg-opacity-30 rounded-md shadow-md">
            <AiFillFileText size={40} />
            <div className="flex flex-col">
              <h4 className="text-lg font-bold uppercase text-center tm:text-left">
                What do we do?
              </h4>
              <p className="text-center tm:text-left">
                We are dedicated to storing files with the highest security and
                speed, and to deliver them at maximum speed, always fulfilling
                the expectations of our users
              </p>
            </div>
          </div>
          <div className="flex flex-col tm:flex-row items-center space-y-4 tm:space-x-6 tm:space-y-0 px-6 py-4 bg-default-100 bg-opacity-30 rounded-md shadow-md">
            <IoSpeedometerSharp size={40} />
            <div className="flex flex-col">
              <h4 className="text-lg font-bold uppercase text-center tm:text-left">
                Is there a speed limit?
              </h4>
              <p className="text-center tm:text-left">
                No, we do not have a download speed limit or upload of files
                since we are interested in our users have the best and fastest
                experience with our services
              </p>
            </div>
          </div>
          <div className="flex flex-col tm:flex-row items-center space-y-4 tm:space-x-6 tm:space-y-0 px-6 py-4 bg-default-100 bg-opacity-30 rounded-md shadow-md">
            <FaMoneyBillWaveAlt size={40} />
            <div className="flex flex-col">
              <h4 className="text-lg font-bold uppercase text-center tm:text-left">
                Can I earn money with you?
              </h4>
              <p className="text-center tm:text-left">
                Yes, we offer an affiliate program in which we give you profit
                for each download of the files you upload
              </p>
            </div>
          </div>
          <div className="flex flex-col tm:flex-row items-center space-y-4 tm:space-x-6 tm:space-y-0 px-6 py-4 bg-default-100 bg-opacity-30 rounded-md shadow-md">
            <FaUsers size={40} />
            <div className="flex flex-col">
              <h4 className="text-lg font-bold uppercase text-center tm:text-left">
                Why prefer us?
              </h4>
              <p className="text-center tm:text-left">
                We are a company committed to quality and speed, and we believe
                in the continuous improvement of our services to always provide
                the best experience
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="relative w-full h-[100px] mb-6">
        <Image src="/svgs/curveseparator1.svg" alt="" fill />
      </div>
      <div
        id="aboutUs"
        className="flex flex-col space-y-16 mt-24 mb-24 px-8 py-4"
      >
        <h3 className="text-3xl font-bold uppercase text-center">About us</h3>
        <div className="flex flex-col lgmd:flex-row justify-center items-center space-y-10 lgmd:space-x-20 lgmd:space-y-0">
          <Image
            src="/svgs/illustration3.svg"
            alt=""
            width={300}
            height={300}
          />
          <div className="flex flex-col px-6 ms:px-10 py-6 bg-white bg-opacity-50 hover:scale-105 rounded-md shadow-md duration-300">
            <h3 className="text-lg font-bold uppercase text-center">
              About us?
            </h3>
            <div className="flex flex-col space-y-3 mt-2 text-center">
              <p>
                We are a company committed to providing
                <br />
                the best services with the best quality
                <br />
                and speed, always listening to our users
              </p>
              <p>
                If you like what we do, you can support us
                <br />
                to continue improving and growing
              </p>
            </div>
            <Link
              className="button mt-4"
              href="https://www.buymeacoffee.com/altfastdonate"
              target="_blank"
            >
              <BiDonateHeart size={20} />
              <span className="text-sm font-bold uppercase">Donate</span>
            </Link>
          </div>
        </div>
      </div>
      <div className="relative w-full h-[100px] mt-6">
        <Image
          className="rotate-180"
          src="/svgs/curveseparator2.svg"
          alt=""
          fill
        />
      </div>
    </div>
  );
};

export default Home;
