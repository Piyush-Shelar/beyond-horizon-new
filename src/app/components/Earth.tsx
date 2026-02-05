
import styled from 'styled-components';
import earthTexture from '../../assets/earth_texture.png';

const Earth = () => {
  return (
    <StyledWrapper>
      <div className="section-banner">
        <div id="star-1">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-2">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-3">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-4">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-5">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-6">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
        <div id="star-7">
          <div className="curved-corner-star">
            <div id="curved-corner-bottomright" />
            <div id="curved-corner-bottomleft" />
          </div>
          <div className="curved-corner-star">
            <div id="curved-corner-topright" />
            <div id="curved-corner-topleft" />
          </div>
        </div>
      </div>
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  .section-banner {
    height: 650px;
    width: 650px;
    position: relative;
    /* Use the imported local texture */
    background: url(${earthTexture}) repeat-x;
    background-size: cover;
    background-position: 0 center;
    border-radius: 50%;
    margin: 0 auto;
    box-shadow: inset 160px 0 120px 10px rgba(0, 0, 0, 0.9), inset -10px 0 25px 2px rgba(220, 240, 255, 0.5), 0 0 30px 2px rgba(100, 180, 255, 0.3);
    animation: earthRotate 30s linear infinite;
    transform-style: preserve-3d;
    background-color: #000;
  }

  @keyframes earthRotate {
    0% {
      background-position: 0 center;
    }
    100% {
      /* Since we use cover, the 2:1 image on a 650px height box will have a width of 1300px. */
      background-position: -1300px center;
    }
  }

  .curved-corner-star {
    display: flex;
    position: relative;
  }

  #curved-corner-bottomleft,
  #curved-corner-bottomright,
  #curved-corner-topleft,
  #curved-corner-topright {
    width: 4px;
    height: 5px;
    overflow: hidden;
    position: relative;
  }

  #curved-corner-bottomleft:before,
  #curved-corner-bottomright:before,
  #curved-corner-topleft:before,
  #curved-corner-topright:before {
    content: "";
    display: block;
    width: 200%;
    height: 200%;
    position: absolute;
    border-radius: 50%;
  }

  #curved-corner-bottomleft:before {
    bottom: 0;
    left: 0;
    box-shadow: -5px 5px 0 0 white;
  }

  #curved-corner-bottomright:before {
    bottom: 0;
    right: 0;
    box-shadow: 5px 5px 0 0 white;
  }

  #curved-corner-topleft:before {
    top: 0;
    left: 0;
    box-shadow: -5px -5px 0 0 white;
  }

  #curved-corner-topright:before {
    top: 0;
    right: 0;
    box-shadow: 5px -5px 0 0 white;
  }

  @keyframes twinkling {
    0%,
    100% {
      opacity: 0.1;
    }
    50% {
      opacity: 1;
    }
  }

  #star-1 {
    position: absolute;
    left: -20px;
    animation: twinkling 3s infinite;
  }

  #star-2 {
    position: absolute;
    left: -40px;
    top: 30px;
    animation: twinkling 2s infinite;
  }
  #star-3 {
    position: absolute;
    left: 350px;
    top: 90px;
    animation: twinkling 4s infinite;
  }
  #star-4 {
    position: absolute;
    left: 200px;
    top: 290px;
    animation: twinkling 3s infinite;
  }
  #star-5 {
    position: absolute;
    left: 50px;
    top: 270px;
    animation: twinkling 1.5s infinite;
  }

  #star-6 {
    position: absolute;
    left: 250px;
    top: -50px;
    animation: twinkling 4s infinite;
  }
  #star-7 {
    position: absolute;
    left: 290px;
    top: 60px;
    animation: twinkling 2s infinite;
  }
`;

export default Earth;
